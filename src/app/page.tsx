import Link from "next/link";
import Script from "next/script";
import { BUSINESS } from "@/lib/business";
import { DemoClient } from "./demo-client";

export default function HomePage() {
  return (
    <div className="page">
      <header className="topbar">
        <div className="topbar-inner brand">
          <div>
            <h1>{BUSINESS.name}</h1>
            <p>Website chat widget · Phelps, Kentucky</p>
          </div>
          <Link href="/leads">Owner leads inbox</Link>
        </div>
      </header>

      <main className="wrap">
        <section className="hero">
          <h2>Live demo and WordPress install</h2>
          <p>
            This floating chat replaces the Podium website chat button on acservicesllcky.com.
            Try the widget in the bottom-right corner, then copy the one-line embed for WordPress.
          </p>
        </section>

        <section className="grid">
          <article className="card">
            <h3>Install on WordPress</h3>
            <p>
              Add this script once. It loads the chat button on every page and sends leads to this
              app. The snippet uses the live hosted address of this page.
            </p>
            <DemoClient />
            <ol className="steps">
              <li>Install the WPCode plugin, or Insert Headers and Footers, from the WordPress plugin screen.</li>
              <li>Open the plugin and paste the script into the site-wide footer box.</li>
              <li>Save, then visit acservicesllcky.com and confirm the navy “Text / Chat with AC Services” button appears.</li>
            </ol>
            <div className="preview-note">
              The chat button is live on this page now. Open it, tap a topic, and send a test lead.
            </div>
          </article>

          <article className="card">
            <h3>What visitors can do</h3>
            <ul>
              <li>Ask about no-heat or no-AC emergencies, estimates, Generac, and tune-ups.</li>
              <li>Get hours, phone numbers, service area, warranties, and financing right away.</li>
              <li>Send a lead with name, mobile phone, city, service type, and a short description.</li>
            </ul>
            <div className="facts">
              <div><strong>Hours:</strong> {BUSINESS.hours}</div>
              <div><strong>Phones:</strong> {BUSINESS.phones.join(" · ")}</div>
              <div><strong>Service area:</strong> {BUSINESS.serviceArea}</div>
              <div><strong>Shop:</strong> {BUSINESS.location}</div>
              <div><strong>Warranties:</strong> {BUSINESS.warranties}</div>
              <div><strong>Financing:</strong> {BUSINESS.financing}</div>
            </div>
          </article>
        </section>
      </main>

      <Script src="/widget.js" strategy="afterInteractive" />
    </div>
  );
}
