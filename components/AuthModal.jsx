"use client";
import { useEffect, useRef, useState } from "react";
import { BASE } from "@/lib/site";
import { accountsEnabled, loadSupabase, requestAuth } from "@/lib/supabase";
import { IconClose, IconLock, Logo } from "./Icons";

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;

export function passwordProblem(pw) {
  if (pw.length < 10) return "Use at least 10 characters.";
  if (pw.length > 72) return "Use 72 characters or fewer.";
  if (!/[a-zA-Z]/.test(pw) || !/[0-9]/.test(pw)) return "Include at least one letter and one number.";
  return "";
}

const TITLES = { signin: "Welcome back", signup: "Create your free account", forgot: "Reset your password" };

export default function AuthModal({ open, mode: initialMode, reason, onClose }) {
  const ref = useRef(null);
  const [mode, setMode] = useState(initialMode || "signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [lockedUntil, setLockedUntil] = useState(0);
  const failures = useRef(0);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open) {
      if (accountsEnabled) requestAuth(); // start loading the login library while they type
      setMode(initialMode || "signin");
      setError("");
      setNotice("");
      setPassword("");
      setConfirm("");
      if (!d.open) d.showModal();
    } else if (d.open) d.close();
  }, [open, initialMode]);

  const switchMode = (m) => {
    setMode(m);
    setError("");
    setNotice("");
    setPassword("");
    setConfirm("");
  };

  async function submit(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    const cleanEmail = email.trim().toLowerCase();

    if (!EMAIL_RE.test(cleanEmail)) return setError("Enter a valid email address.");
    if (Date.now() < lockedUntil) return setError("Too many attempts. Please wait 30 seconds and try again.");
    if (mode === "signup") {
      const p = passwordProblem(password);
      if (p) return setError(p);
      if (password !== confirm) return setError("The two passwords don't match.");
    }
    if (mode === "signin" && !password) return setError("Enter your password.");

    const sb = await loadSupabase();
    if (!sb) {
      return setError("Accounts aren't connected yet. (Site owner: follow the Supabase steps in the README.) Nobody can sign in until they are.");
    }

    setBusy(true);
    try {
      const home = `${window.location.origin}${BASE}/`;
      if (mode === "signin") {
        const { error: err } = await sb.auth.signInWithPassword({ email: cleanEmail, password });
        if (err) {
          failures.current += 1;
          if (failures.current >= 5) {
            setLockedUntil(Date.now() + 30000);
            failures.current = 0;
          }
          if (err.code === "email_not_confirmed") setError("Please confirm your email first. Check your inbox for our link.");
          else if (err.status === 429) setError("Too many attempts. Please wait a minute and try again.");
          // Same message for "no such account" and "wrong password", so nobody can probe which emails exist.
          else setError("That email and password don't match an account.");
          return;
        }
        failures.current = 0;
        onClose();
      } else if (mode === "signup") {
        const { data, error: err } = await sb.auth.signUp({ email: cleanEmail, password, options: { emailRedirectTo: home } });
        if (err) {
          if (err.status === 429) setError("Too many sign-ups right now. Please try again shortly.");
          else if (err.code === "weak_password") setError("That password is too easy to guess. Try a longer one.");
          else setError("We couldn't create that account. Please check your details and try again.");
          return;
        }
        if (data.session) onClose();
        else setNotice(`Almost done! We've sent a confirmation link to ${cleanEmail}. Open it to activate your account.`);
      } else {
        await sb.auth.resetPasswordForEmail(cleanEmail, { redirectTo: `${home}account/reset/` });
        setNotice("If an account exists for that email, we've sent a link to reset your password.");
      }
    } catch {
      setError("Something went wrong. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog ref={ref} className="modal modal-auth" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-labelledby="auth-title">
      <button type="button" className="icon-btn modal-x" onClick={onClose} aria-label="Close">
        <IconClose />
      </button>
      <div className="auth">
        <Logo size={40} />
        <h2 id="auth-title">{TITLES[mode]}</h2>
        {reason && mode !== "forgot" && <p className="muted center">{reason}</p>}
        {!accountsEnabled && (
          <p className="banner">
            <IconLock width={14} height={14} /> Preview: accounts aren't connected yet, so no one can sign in.
          </p>
        )}

        {mode !== "forgot" && (
          <div className="seg" role="tablist">
            <button type="button" role="tab" aria-selected={mode === "signin"} className={mode === "signin" ? "is-active" : ""} onClick={() => switchMode("signin")}>
              Sign in
            </button>
            <button type="button" role="tab" aria-selected={mode === "signup"} className={mode === "signup" ? "is-active" : ""} onClick={() => switchMode("signup")}>
              Create account
            </button>
          </div>
        )}

        <form onSubmit={submit} noValidate className="auth-form">
          <label>
            Email
            <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={254} required />
          </label>
          {mode !== "forgot" && (
            <label>
              Password
              <input type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} maxLength={72} required />
            </label>
          )}
          {mode === "signup" && (
            <>
              <label>
                Confirm password
                <input type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} maxLength={72} required />
              </label>
              <p className="hint">At least 10 characters, with a letter and a number.</p>
            </>
          )}

          {error && <p className="form-error" role="alert">{error}</p>}
          {notice && <p className="form-ok" role="status">{notice}</p>}

          <button type="submit" className="btn btn-primary full" disabled={busy}>
            {busy ? <span className="spinner" /> : mode === "signin" ? "Sign in" : mode === "signup" ? "Create free account" : "Send reset link"}
          </button>
        </form>

        {mode === "signin" && (
          <button type="button" className="link-btn" onClick={() => switchMode("forgot")}>
            Forgot your password?
          </button>
        )}
        {mode === "forgot" && (
          <button type="button" className="link-btn" onClick={() => switchMode("signin")}>
            Back to sign in
          </button>
        )}
        <p className="fine">Free forever. We only store your email and the stocks you save. You can delete your account at any time.</p>
      </div>
    </dialog>
  );
}
