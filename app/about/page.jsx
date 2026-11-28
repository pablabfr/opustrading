import SimplePage from "@/components/SimplePage";
import { site } from "@/lib/site";

export const metadata = { title: "About", description: `What ${site.name} is and how it works.` };

export default function About() {
  return (
    <SimplePage title={`About ${site.name}`}>
      <p>{site.name} is a free website that rounds up live stock market and business news and explains every story in plain English. It's made for everyday investors and people who are just getting started.</p>
      <h2>How it works</h2>
      <p>Throughout the day we collect headlines from trusted news publishers. An AI model writes a short summary of each one, explains why it might matter to investors, and links the companies involved to live charts. Every story links back to the original article, and we recommend reading it in full. The page checks for new stories every minute.</p>
      <h2>Free accounts</h2>
      <p>You don't need an account to read anything. A free account lets you save the companies you follow to a watchlist and see their news in one place.</p>
      <h2>Important</h2>
      <p>AI can make mistakes. The summaries are for information only and are <strong>not financial advice</strong>. We never tell you what to buy or sell. If you're unsure about an investment, speak to a qualified financial adviser. When you invest, your capital is at risk and you could get back less than you put in.</p>
      <h2>How the site is free</h2>
      <p>The site is paid for by adverts and by affiliate links to some investing platforms. If you open an account through one of those links, we may earn a commission at no extra cost to you. This never affects which news we show.</p>
      <h2>Contact</h2>
      <p>Questions or corrections? Email <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>.</p>
    </SimplePage>
  );
}
