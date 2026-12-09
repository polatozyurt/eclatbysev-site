import { endSession } from "@/lib/customers";
import { guardJson } from "@/lib/security";

export async function POST(req: Request) {
  const b = await guardJson(req, "logout", 30, 600);
  if (b instanceof Response) return b;
  await endSession();
  return Response.json({ ok: true });
}
