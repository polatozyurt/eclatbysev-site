import { LegalPage, legalMetadata } from "@/components/LegalPage";

export const metadata = legalMetadata("en", "shipping");

export default function Page() {
  return <LegalPage lang="en" k="shipping" />;
}
