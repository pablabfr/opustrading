"use client";
import { useEffect, useState } from "react";
import { BASE } from "@/lib/site";
import { loadSupabase } from "@/lib/supabase";
import { passwordProblem } from "./AuthModal";

export default function ResetPassword() {
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let unsubscribe = null;
    let cancelled = false;
    loadSupabase().then((sb) => {
      if (!sb || cancelled) return;
      // The reset link from the email signs the person in for this one purpose.
      const { data } = sb.auth.onAuthStateChange((event, session) => {
        if (event === "PASSWORD_RECOVERY" || session) setReady(true);
      });
      unsubscribe = () => data.subscription.unsubscribe();
      sb.auth.getSession().then(({ data: d }) => d.session && setReady(true));
    });
    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, []);

  async function submit(e) {
    e.preventDefault();
    setError("");
    const p = passwordProblem(password);
    if (p) return setError(p);
    if (password !== confirm) return setError("The two passwords don't match.");
    setBusy(true);
    const sb = await loadSupabase();
    const { error: err } = sb ? await sb.auth.updateUser({ password }) : { error: true };
    setBusy(false);
    if (err) return setError("Couldn't update your password. The link may have expired, so please request a new one.");
    setDone(true);
  }

  if (done) {
    return (
      <p className="form-ok">
        Your password has been updated. <a href={`${BASE}/`}>Go to the news →</a>
      </p>
    );
  }
  if (!ready) {
    return <p className="muted">Open this page using the link in your password reset email. If the link has expired, request a new one from the sign-in window.</p>;
  }
  return (
    <form onSubmit={submit} className="auth-form narrow" noValidate>
      <label>
        New password
        <input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} maxLength={72} />
      </label>
      <label>
        Confirm new password
        <input type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} maxLength={72} />
      </label>
      <p className="hint">At least 10 characters, with a letter and a number.</p>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button type="submit" className="btn btn-primary full" disabled={busy}>
        {busy ? <span className="spinner" /> : "Save new password"}
      </button>
    </form>
  );
}
