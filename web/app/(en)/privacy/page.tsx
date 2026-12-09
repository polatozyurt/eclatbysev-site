import { LegalPage, legalMetadata } from "@/components/LegalPage";

export const metadata = legalMetadata("en", "privacy");

export default function Page() {
  return <LegalPage lang="en" k="privacy" />;
}
