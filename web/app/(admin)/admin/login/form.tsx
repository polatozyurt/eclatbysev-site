"use client";

import { useActionState } from "react";
import { loginAction } from "../actions";

const MSG = { wrong: "Şifre yanlış.", locked: "Çok fazla deneme. 15 dakika sonra tekrar dene.", off: "Panel şifresi ayarlanmamış." };

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, {});
  return (
    <form action={action} className="form">
      <h1 style={{ fontSize: 32, marginBottom: 8 }}>Giriş</h1>
      <label>
        Şifre
        <input type="password" name="password" autoComplete="current-password" required autoFocus aria-invalid={!!state.error} aria-describedby={state.error ? "login-err" : undefined} />
      </label>
      {state.error && <p id="login-err" className="warn" role="alert" style={{ margin: 0 }}>{MSG[state.error]}</p>}
      <button className="pri" disabled={pending}>{pending ? "Kontrol ediliyor…" : "Giriş yap"}</button>
    </form>
  );
}
