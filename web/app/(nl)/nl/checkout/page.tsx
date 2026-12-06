import { CheckoutPage, checkoutMetadata } from "@/components/CheckoutPage";

export const metadata = checkoutMetadata("nl", "form");

export default function Page() {
  return <CheckoutPage lang="nl" kind="form" />;
}
