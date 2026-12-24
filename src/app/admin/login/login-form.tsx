"use client";

import { useActionState } from "react";
import { logIn } from "../actions";
import styles from "../admin.module.css";

export function LoginForm() {
  const [message, action, pending] = useActionState(logIn, null);
  return (
    <form action={action} className={styles.login}>
      <h1>PSS Admin</h1>
      <label htmlFor="password">Password</label>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        aria-describedby={message ? "login-message" : undefined}
      />
      {message && (
        <p id="login-message" role="alert" className={styles.bad}>
          {message}
        </p>
      )}
      <button type="submit" className={styles.strong} disabled={pending}>
        {pending ? "Logging in…" : "Log in"}
      </button>
    </form>
  );
}
