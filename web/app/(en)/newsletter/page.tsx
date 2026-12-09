import { AccountPage, accountMetadata } from "@/components/AccountPages";

export const metadata = accountMetadata("en", "newsletter");

export default function Page() {
  return <AccountPage lang="en" kind="newsletter" />;
}
