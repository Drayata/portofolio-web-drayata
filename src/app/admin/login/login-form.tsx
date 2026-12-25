"use client";

import { useActionState } from "react";
import { signIn } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(signIn, { email: "", error: "" });
  const invalid = state.error ? { "aria-invalid": true, "aria-describedby": "login-error" } : {};

  return (
    <form className="card login-form" action={action}>
      <label className="f">
        <span>Email</span>
        <input className="in" type="email" name="email" autoComplete="username" required maxLength={254} defaultValue={state.email} {...invalid} />
      </label>
      <label className="f">
        <span>Password</span>
        <input className="in" type="password" name="password" autoComplete="current-password" required maxLength={200} {...invalid} />
      </label>
      <p className="login-error" id="login-error" role="alert">{state.error}</p>
      <button className="btn ink" type="submit" disabled={pending}>{pending ? "Memeriksa…" : "Masuk"}</button>
    </form>
  );
}
