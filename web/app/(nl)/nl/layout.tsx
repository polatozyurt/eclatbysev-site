import "lenis/dist/lenis.css";
import "../../globals.css";
import { Shell } from "@/components/Shell";
import { baseMetadata } from "@/lib/site-metadata";

export const metadata = baseMetadata;

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell lang="nl">{children}</Shell>;
}
