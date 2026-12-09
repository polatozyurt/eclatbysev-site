import { redirect } from "next/navigation";
import { adminConfigured, isAdmin } from "@/lib/admin-auth";
import { LoginForm } from "./form";

export const metadata = { title: "Giriş" };

export default async function Login() {
  if (await isAdmin()) redirect("/admin/");
  return (
    <div className="login">
      <div className="card">
        <div className="logo">Éclat by Sev<small>Mağaza paneli</small></div>
        {adminConfigured() ? (
          <LoginForm />
        ) : (
          <p>Panel şifresi henüz ayarlanmadı. Cloudflare&apos;de <b>ADMIN_PASSWORD</b> ortam değişkenine en az 10 karakterlik bir şifre ekleyip yeniden yayınla.</p>
        )}
      </div>
    </div>
  );
}
