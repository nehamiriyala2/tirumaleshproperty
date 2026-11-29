import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { getSettings } from "@/lib/queries";

export const metadata: Metadata = { title: "Terms & Conditions", alternates: { canonical: "/terms" }, openGraph: { url: "/terms" } };

export default async function TermsPage() {
  const s = await getSettings();
  return (
    <LegalPage title="Terms & Conditions" updated="November 2026">
      <p>By using this website you agree to the following terms.</p>
      <h2>Information on this website</h2>
      <ul>
        <li>
          Project descriptions, layout plans, brochures and images are provided for general information. They are not a
          legal offer or a contract.
        </li>
        <li>
          Plot availability, dimensions and amenities can change. Please confirm all details with our team, and verify
          title and approval documents, before making any payment.
        </li>
        <li>
          Prices shown on this website are indicative and may change without notice. The final price is confirmed only
          in writing at the time of booking.
        </li>
        <li>Maps show the general area of each venture and are not survey-accurate.</li>
      </ul>
      <h2>Third-party material</h2>
      <p>
        Some brochures and layout plans shown on this site were prepared by project developers or their consultants and
        are reproduced exactly as supplied. Where a venture is developed or marketed by another firm, this is stated on the
        venture page.
      </p>
      <h2>Bookings</h2>
      <p>
        Any booking, agreement or sale is governed only by the signed documents between the buyer and the seller, and
        not by the content of this website.
      </p>
      <h2>Contact</h2>
      <p>Questions about these terms can be sent to {s.companyName} through the enquiry form on this website.</p>
    </LegalPage>
  );
}
