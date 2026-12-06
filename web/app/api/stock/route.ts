import { dbConfigured } from "@/lib/db";
import { allStock } from "@/lib/orders";

// Which pieces can't be added to the bag right now (sold out or switched off).
export async function GET() {
  if (!dbConfigured()) return Response.json({ soldOut: [] });
  try {
    const stock = await allStock();
    const soldOut = [...stock.values()].filter((s) => !s.active || s.qty === 0).map((s) => s.slug);
    return Response.json({ soldOut }, { headers: { "Cache-Control": "public, max-age=0, s-maxage=30, stale-while-revalidate=120" } });
  } catch (e) {
    console.error("[stock]", e);
    return Response.json({ soldOut: [] });
  }
}
