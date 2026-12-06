import { CheckoutPage, checkoutMetadata } from "@/components/CheckoutPage";

export const metadata = checkoutMetadata("en", "thanks");

export default function Page() {
  return <CheckoutPage lang="en" kind="thanks" />;
}
