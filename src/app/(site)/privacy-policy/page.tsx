import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { getSettings } from "@/lib/queries";

export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy-policy" }, openGraph: { url: "/privacy-policy" } };

export default async function PrivacyPage() {
  const s = await getSettings();
  return (
    <LegalPage title="Privacy Policy" updated="November 2026">
      <p>
        This policy explains how {s.companyName} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) handles the information you share
        through this website.
      </p>
      <h2>Information we collect</h2>
      <ul>
        <li>Details you enter in our enquiry or callback forms: name, mobile number, the venture and plot you are interested in, and your message.</li>
        <li>Basic technical data sent by your browser, such as IP address and browser type, used to prevent spam and abuse.</li>
      </ul>
      <h2>How we use it</h2>
      <ul>
        <li>To respond to your enquiry, call you back, and share project details you asked for.</li>
        <li>To arrange site visits and follow up on your interest in our ventures.</li>
      </ul>
      <p>We do not sell your personal information.</p>
      <h2>WhatsApp and maps</h2>
      <p>
        When you choose to contact us on WhatsApp or open a Google Map, you leave our website and the privacy policy of
        that service applies.
      </p>
      <h2>Retention</h2>
      <p>We keep enquiry details only as long as needed to assist you, or as required by law.</p>
      <h2>Your choices</h2>
      <p>You can ask us at any time to update or delete the details you shared, or to stop contacting you.</p>
      <h2>Contact</h2>
      <p>
        For privacy questions, contact us through the enquiry form
        {s.email ? ` or at ${s.email}` : ""}{s.phone ? `, or call ${s.phone}` : ""}.
      </p>
    </LegalPage>
  );
}
