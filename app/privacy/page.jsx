import SimplePage from "@/components/SimplePage";
import { site } from "@/lib/site";

export const metadata = { title: "Privacy & cookies", description: `How ${site.name} uses cookies and data.` };

export default function Privacy() {
  return (
    <SimplePage title="Privacy & cookies">
      <p>You can read everything on {site.name} without an account.</p>
      <h2>If you create an account</h2>
      <p>We store your email address, a securely hashed version of your password (we can never see your actual password), and the list of companies you save to your watchlist. This is held by our database provider, Supabase. We use your email only to let you sign in and to send account emails such as confirmation and password reset links. We never sell your data.</p>
      <p>You can delete your account at any time from the account menu (top right). This permanently removes your email and watchlist.</p>
      <h2>Adverts and cookies</h2>
      <p>We show adverts from Google AdSense. Google and its partners may use cookies to show ads, measure how well they work and, if you agree, personalise them based on your visits to this and other websites. When you first visit, you'll be asked whether you consent to this, and you can change your choice at any time.</p>
      <p>Learn more at <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">policies.google.com/technologies/partner-sites</a>. You can turn off personalised ads at <a href="https://adssettings.google.com" target="_blank" rel="noopener">adssettings.google.com</a>.</p>
      <h2>Stored on your device</h2>
      <p>Your choices on the Settings page (theme, text size, topics and so on) are saved in your browser's local storage, along with your sign-in if you have an account. They never leave your device except to keep you signed in. You can reset them from Settings at any time.</p>
      <h2>Charts</h2>
      <p>Live prices and charts are provided by TradingView, which loads its own content and may set its own cookies. See TradingView's privacy policy for details.</p>
      <h2>Affiliate links</h2>
      <p>Some links to investing platforms are affiliate links. If you click one, that platform may use cookies to record that you came from our site.</p>
      <h2>Your rights</h2>
      <p>Under UK data protection law you have the right to access, correct and delete your personal data. Contact <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a> with any questions.</p>
    </SimplePage>
  );
}
