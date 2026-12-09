import { currentCustomer, listAddresses, saveAddress } from "@/lib/customers";
import { sql } from "@/lib/db";
import { guardJson } from "@/lib/security";
import { readAddress } from "@/lib/validate";

// One route for the address book: {action: "add" | "update" | "delete" | "default", id?, address?}
export async function POST(req: Request) {
  const b = await guardJson(req, "addresses", 40, 600);
  if (b instanceof Response) return b;
  const c = await currentCustomer().catch(() => null);
  if (!c) return Response.json({ error: "auth" }, { status: 401 });
  const id = Number.isInteger(b.id) ? (b.id as number) : 0;
  const a = b.action === "add" || b.action === "update" ? readAddress(b.address) : null;

  if (b.action === "add") {
    if (!a) return Response.json({ error: "invalid" }, { status: 400 });
    if ((await saveAddress(c.id, a, b.isDefault === true)) === null) return Response.json({ error: "full" }, { status: 409 });
  } else if (b.action === "update") {
    if (!a || !id) return Response.json({ error: "invalid" }, { status: 400 });
    await sql(
      "update addresses set first_name=$3, last_name=$4, phone=$5, street=$6, postal=$7, city=$8, country=$9 where id = $1 and customer_id = $2",
      [id, c.id, a.firstName, a.lastName, a.phone, a.street, a.postal, a.city, a.country],
    );
  } else if (b.action === "delete" && id) {
    await sql("delete from addresses where id = $1 and customer_id = $2", [id, c.id]);
    // keep a default if any address is left
    await sql("update addresses set is_default = true where id = (select id from addresses where customer_id = $1 order by id limit 1) and not exists (select 1 from addresses where customer_id = $1 and is_default)", [c.id]);
  } else if (b.action === "default" && id) {
    await sql("update addresses set is_default = (id = $1) where customer_id = $2", [id, c.id]);
  } else return Response.json({ error: "invalid" }, { status: 400 });

  return Response.json({ addresses: await listAddresses(c.id) });
}
