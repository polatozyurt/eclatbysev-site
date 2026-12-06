import { CheckoutPage, checkoutMetadata } from "@/components/CheckoutPage";

export const metadata = checkoutMetadata("en", "form");

export default function Page() {
  return <CheckoutPage lang="en" kind="form" />;
}
