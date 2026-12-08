import { LegalPage, legalMetadata } from "@/components/LegalPage";

export const metadata = legalMetadata("nl", "privacy");

export default function Page() {
  return <LegalPage lang="nl" k="privacy" />;
}
