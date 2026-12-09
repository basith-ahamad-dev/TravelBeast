import type { Metadata } from "next";
import { getSettings } from "@/lib/queries";
import { LegalPage, type LegalSection } from "@/components/public/LegalPage";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms that govern your use of the TravelBeast website, travel information, packages and services.",
};



const sections: LegalSection[] = [
  {
    title: "Introduction",
    body: [
      "Welcome to TravelBeast. These Terms & Conditions govern your access to and use of the TravelBeast website, including its travel guides, destination information, tourism packages, images and other services.",
      "By accessing or using this website, you agree to these Terms & Conditions. If you do not agree, please discontinue using the website.",
    ],
  },
  {
    title: "About TravelBeast",
    body: [
      "TravelBeast is a Sri Lanka tourism information platform designed to help visitors discover destinations, attractions, travel experiences and tourism opportunities across Sri Lanka.",
      "We aim to provide useful information to help travellers explore the country and plan their journeys.",
    ],
  },
  {
    title: "Website Usage",
    body: [
      "When using TravelBeast, you agree to:",
      [
        "Use the website for lawful purposes.",
        "Provide accurate information when submitting forms.",
        "Avoid activities that may affect website security or functionality.",
        "Not copy, reproduce or redistribute website content without permission.",
        "Not misuse website features or attempt unauthorized access.",
      ],
    ],
  },
  {
    title: "Travel Information and Accuracy",
    body: [
      "We make reasonable efforts to ensure that the information published on TravelBeast is accurate and up to date.",
      "However, travel information such as:",
      [
        "Destination details and descriptions.",
        "Opening hours and entrance fees.",
        "Accommodation and transportation information.",
        "Weather and seasonal recommendations.",
        "Tourist attractions and activities.",
      ],
      "may change without prior notice.",
      "Visitors should independently confirm important travel details before making travel arrangements.",
    ],
  },
  {
    title: "Travel Packages and Services",
    body: [
      "TravelBeast may display travel packages, suggested itineraries and tourism-related services.",
      "Unless explicitly stated otherwise, displaying a package or service does not constitute a confirmed reservation or booking.",
      "Where booking services are provided, the applicable package details, pricing, inclusions, exclusions and booking conditions will be communicated separately.",
    ],
  },
  {
    title: "Payments, Cancellations and Refunds",
    body: [
      "If TravelBeast offers paid bookings or travel-related services, payment terms, cancellation conditions and refund eligibility will be communicated before a transaction is completed.",
      "Any applicable refund or cancellation policy will depend on the specific service and the relevant booking agreement.",
    ],
  },
  {
    title: "Third-Party Services and External Links",
    body: [
      "Our website may contain links to external websites, service providers, accommodation platforms, transportation services and other third-party resources.",
      "TravelBeast does not control these external websites and is not responsible for their content, availability, policies or services.",
      "Users should review the terms and privacy policies of third-party websites before using their services.",
    ],
  },
  {
    title: "Intellectual Property",
    body: [
      "Unless otherwise stated, website content, including text, graphics, logos, designs, images and other materials, is owned by or licensed to TravelBeast.",
      "You may not reproduce, modify, distribute or commercially use our content without prior written permission from the relevant rights holder.",
    ],
  },
  {
    title: "User Submissions",
    body: [
      "If you submit reviews, feedback, enquiries, photographs or other content through our website, you confirm that:",
      [
        "You have the necessary rights to submit the content.",
        "Your submission does not violate another person's rights.",
        "Your submission does not contain unlawful, misleading or harmful material.",
      ],
      "We reserve the right to remove inappropriate submissions where necessary.",
    ],
  },
  {
    title: "Limitation of Liability",
    body: [
      "TravelBeast provides travel information for general informational purposes.",
      "We are not responsible for losses, damages, delays, injuries or inconveniences arising from reliance on website information, changes to travel conditions, third-party services or circumstances beyond our reasonable control.",
      "Nothing in these Terms excludes liability where such exclusion is prohibited by applicable law.",
    ],
  },
  {
    title: "Website Availability",
    body: [
      "We aim to keep TravelBeast accessible. However, we do not guarantee uninterrupted availability.",
      "Maintenance, technical problems, hosting issues or other circumstances may temporarily affect website access.",
    ],
  },
  {
    title: "Changes to These Terms",
    body: [
      "We may update these Terms & Conditions when necessary to reflect changes to our website, services or applicable requirements.",
      "Updated terms will be published on this page with a revised Last Updated date.",
    ],
  },
  {
    title: "Governing Law",
    body: ["These Terms & Conditions shall be governed by the applicable laws of Sri Lanka, subject to any mandatory legal requirements that apply."],
  },
];

export default async function TermsPage() {
  const s = await getSettings();
  return <LegalPage s={s} banner="bannerTerms" title="Terms & Conditions" updated="December 9, 2026" intro={[]} contactIntro="If you have questions regarding these Terms & Conditions, please contact us:" sections={sections} />;
}
