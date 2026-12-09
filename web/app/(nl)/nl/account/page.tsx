import { AccountPage, accountMetadata } from "@/components/AccountPages";

export const metadata = accountMetadata("nl", "account");

export default function Page() {
  return <AccountPage lang="nl" kind="account" />;
}
