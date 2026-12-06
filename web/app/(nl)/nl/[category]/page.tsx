import { notFound } from "next/navigation";
import { CategoryPage, categoryMetadata } from "@/components/Pages";
import { dicts } from "@/lib/i18n";
import { categories, type Category } from "@/lib/products";

const d = dicts.nl;
const fromSlug = (slug: string) => categories.find((c) => d.catSlug[c] === slug);

export const dynamicParams = false;

export function generateStaticParams() {
  return categories.map((c) => ({ category: d.catSlug[c] }));
}

export async function generateMetadata({ params }: PageProps<"/nl/[category]">) {
  const c = fromSlug((await params).category);
  return c ? categoryMetadata("nl", c) : {};
}

export default async function Page({ params }: PageProps<"/nl/[category]">) {
  const c: Category | undefined = fromSlug((await params).category);
  if (!c) notFound();
  return <CategoryPage lang="nl" c={c} />;
}
