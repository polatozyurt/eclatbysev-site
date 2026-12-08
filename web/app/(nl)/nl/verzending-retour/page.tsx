import { LegalPage, legalMetadata } from "@/components/LegalPage";

export const metadata = legalMetadata("nl", "shipping");

export default function Page() {
  return <LegalPage lang="nl" k="shipping" />;
}
