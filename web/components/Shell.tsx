import type { ReactNode } from "react";
import type { Lang } from "@/lib/i18n";
import { sans, serif } from "@/lib/fonts";
import { MotionRoot } from "./motion";
import { CartProvider } from "./cart";

// The <html> for one language; each language has its own root layout so lang is right.
export function Shell({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <html lang={lang} className={`${serif.variable} ${sans.variable}`}>
      <body>
        <MotionRoot>
          <CartProvider>{children}</CartProvider>
        </MotionRoot>
      </body>
    </html>
  );
}
