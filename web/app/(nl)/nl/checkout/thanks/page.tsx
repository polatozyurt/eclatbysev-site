import { CheckoutPage, checkoutMetadata } from "@/components/CheckoutPage";

export const metadata = checkoutMetadata("nl", "thanks");

export default function Page() {
  return <CheckoutPage lang="nl" kind="thanks" />;
}
