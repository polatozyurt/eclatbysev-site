import { AccountPage, accountMetadata } from "@/components/AccountPages";

export const metadata = accountMetadata("en", "account");

export default function Page() {
  return <AccountPage lang="en" kind="account" />;
}
