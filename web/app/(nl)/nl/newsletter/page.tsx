import { AccountPage, accountMetadata } from "@/components/AccountPages";

export const metadata = accountMetadata("nl", "newsletter");

export default function Page() {
  return <AccountPage lang="nl" kind="newsletter" />;
}
