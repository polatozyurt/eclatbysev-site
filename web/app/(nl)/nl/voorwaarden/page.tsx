import { LegalPage, legalMetadata } from "@/components/LegalPage";

export const metadata = legalMetadata("nl", "terms");

export default function Page() {
  return <LegalPage lang="nl" k="terms" />;
}
