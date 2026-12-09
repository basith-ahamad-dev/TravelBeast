import type { Metadata } from "next";
import { getSettings } from "@/lib/queries";
import { LegalPage, type LegalSection } from "@/components/public/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How TravelBeast collects, uses, stores and protects personal information when you use our website.",
};





const sections: LegalSection[] = [
  {
    title: "Introduction",
    body: [
      "Welcome to TravelBeast.",
      "Your privacy is important to us. This Privacy Policy explains how TravelBeast collects, uses, stores and protects personal information when you visit or interact with our website.",
      "By using our website, you acknowledge the practices described in this Privacy Policy.",
    ],
  },
  {
    title: "Information We Collect",
    body: [
      "We may collect the following categories of information:",
      { h: "Personal Information" },
      "When you contact us or submit a form, we may collect:",
      [
        "Full name.",
        "Email address.",
        "Telephone number.",
        "Travel enquiries and messages.",
        "Travel preferences and other details you voluntarily provide.",
      ],
      { h: "Technical Information" },
      "When you visit our website, certain technical information may be collected automatically, including:",
      [
        "IP address.",
        "Browser type and version.",
        "Device information.",
        "Operating system.",
        "Pages visited.",
        "Date and time of website access.",
        "General website usage information.",
      ],
      { h: "Location Information" },
      "Some website features, such as maps or location-based services, may use location-related information.",
      "Your device's precise location will only be accessed where the relevant feature requests permission and you choose to allow it.",
    ],
  },
  {
    title: "How We Use Your Information",
    body: [
      "We may use collected information to:",
      [
        "Respond to enquiries and contact requests.",
        "Provide travel-related information.",
        "Assist with travel package enquiries.",
        "Improve website functionality and user experience.",
        "Understand website traffic and visitor behaviour.",
        "Maintain website security.",
        "Prevent spam, misuse and unauthorized activities.",
        "Communicate important service-related updates.",
      ],
      "We will not use personal information for unrelated purposes without an appropriate legal basis.",
    ],
  },
  {
    title: "Cookies and Tracking Technologies",
    body: [
      "TravelBeast may use cookies and similar technologies to improve website functionality and understand visitor activity.",
      "These technologies may help us:",
      [
        "Remember website preferences.",
        "Understand visitor interactions.",
        "Analyse website performance.",
        "Improve navigation and user experience.",
      ],
      "You can manage or disable cookies through your browser settings. Some website features may not function correctly if certain cookies are disabled.",
      "Where required, we will request consent before using non-essential cookies.",
    ],
  },
  {
    title: "Third-Party Services",
    body: [
      "Our website may use third-party services to provide certain features, such as:",
      [
        "Website hosting and infrastructure.",
        "Website analytics.",
        "Google Maps or other mapping services.",
        "Embedded content and external media.",
        "Spam prevention and security services.",
      ],
      "These providers may process certain technical or personal information according to their own privacy policies and applicable arrangements.",
      "We encourage users to review the privacy policies of relevant third-party services.",
    ],
  },
  {
    title: "Sharing of Information",
    body: [
      "We do not sell your personal information.",
      "We may share information with trusted service providers where necessary to operate our website, respond to enquiries, provide requested services or comply with applicable legal requirements.",
      "We may also disclose information where required by law or to protect our website, users or legal interests.",
    ],
  },
  {
    title: "Data Storage and Security",
    body: [
      "We take reasonable technical and organizational measures to protect personal information against unauthorized access, loss, misuse, alteration or disclosure.",
      "However, no method of electronic transmission or storage can be guaranteed to be completely secure.",
      "Access to personal information is limited to authorized individuals and service providers who need it for legitimate operational purposes.",
    ],
  },
  {
    title: "Data Retention",
    body: [
      "We retain personal information only for as long as reasonably necessary for the purposes described in this Privacy Policy, including responding to enquiries, maintaining records, providing services and meeting applicable legal obligations.",
      "When information is no longer required, we take reasonable steps to delete or securely dispose of it.",
    ],
  },
  {
    title: "Your Privacy Choices",
    body: [
      "Depending on applicable law, you may be able to:",
      [
        "Request information about personal data we hold.",
        "Request correction of inaccurate information.",
        "Request deletion of personal information where appropriate.",
        "Withdraw consent where processing relies on consent.",
        "Object to certain uses of your personal information.",
      ],
      "You can contact us to make a privacy-related request.",
    ],
  },
  {
    title: "Children's Privacy",
    body: [
      "TravelBeast is not specifically designed to collect personal information from children.",
      "We do not knowingly collect personal information from children without appropriate authorization where required.",
      "If you believe a child has submitted personal information to us inappropriately, please contact us so that we can review the matter.",
    ],
  },
  {
    title: "External Websites",
    body: [
      "Our website may contain links to third-party websites and services.",
      "We are not responsible for the privacy practices, security or content of external websites.",
      "Visiting an external website is subject to that website's own privacy policy and terms.",
    ],
  },
  {
    title: "International Data Transfers",
    body: [
      "Some third-party service providers may store or process information outside Sri Lanka.",
      "Where applicable, we take reasonable steps to ensure that personal information is handled with appropriate safeguards and in accordance with applicable legal requirements.",
    ],
  },
  {
    title: "Changes to This Privacy Policy",
    body: [
      "We may update this Privacy Policy to reflect changes in our website, services, technologies or legal requirements.",
      "Any changes will be published on this page with an updated Last Updated date.",
    ],
  },
];

export default async function PrivacyPolicyPage() {
  const s = await getSettings();
  return <LegalPage s={s} banner="bannerPrivacy" title="Privacy Policy" updated="December 9, 2026" intro={[]} contactIntro="If you have questions, concerns or requests relating to this Privacy Policy, please contact us:" sections={sections} />;
}
