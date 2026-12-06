import type { Metadata } from "next";
import { SITE } from "./i18n";

export const baseMetadata: Metadata = {
  metadataBase: new URL(SITE),
  icons: {
    icon: [{ url: "/favicon.ico", sizes: "48x48" }, { url: "/img/favicon.svg", type: "image/svg+xml" }],
    apple: "/img/apple-touch-icon.png",
  },
};
