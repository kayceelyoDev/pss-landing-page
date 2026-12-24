"use client";

import { unstable_rethrow } from "next/navigation";
import { useActionState, useEffect, useRef, useState } from "react";
import { logIn } from "../actions";
import styles from "../admin.module.css";
import { reason, type Result } from "../attempt";
import { Message } from "../messages";

export function LoginForm({ to, loggedOut }: { /** The admin page to open after the login */ to: string; loggedOut: boolean }) {
  const [message, action, pending] = useActionState(tryLogIn, null);
  const [shown, setShown] = useState(false);
  const password = useRef<HTMLInputElement>(null);
  const good: Result | null = loggedOut ? { done: true, message: "You are logged out" } : null;

  useEffect(() => {
    if (message) password.current?.focus();
  }, [message]);

  return (
    <form action={action} className={styles.login}>
      <h1>PSS Admin</h1>
      <input type="hidden" name="to" value={to} />
      <label htmlFor="password">Password</label>
      <div className={styles.password}>
        <input
          ref={password}
          id="password"
          name="password"
          type={shown ? "text" : "password"}
          autoComplete="current-password"
          autoCapitalize="none"
          spellCheck={false}
          required
          aria-invalid={message ? true : undefined}
          aria-describedby="login-message"
        />
        <button type="button" className={styles.quiet} aria-pressed={shown} onClick={() => setShown(!shown)}>
          {shown ? "Hide" : "Show"}
          <span className={styles.unseen}> password</span>
        </button>
      </div>
      <Message id="login-message" result={pending ? null : message ? { done: false, message: message.text } : good} />
      <button type="submit" className={styles.strong} disabled={pending}>
        {pending ? "Logging in…" : "Log in"}
      </button>
    </form>
  );
}

/** A new object for every try, so the same message twice is also noticed. */
async function tryLogIn(_previous: { text: string } | null, form: FormData): Promise<{ text: string } | null> {
  try {
    const text = await logIn(form);
    return text ? { text } : null;
  } catch (error) {
    unstable_rethrow(error);
    return { text: reason(error) };
  }
}
