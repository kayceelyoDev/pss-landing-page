"use client";

import { unstable_isUnrecognizedActionError, unstable_rethrow } from "next/navigation";

/** What every change in the admin answers. */
export type Result = { done: boolean; message: string; /** The login ran out */ loggedOut?: boolean };

/** Does something on the server. When the answer does not come, that becomes a message and not an error page. */
export async function attempt<Answer extends Result>(action: () => Promise<Answer>): Promise<Answer | Result> {
  try {
    return await action();
  } catch (error) {
    unstable_rethrow(error);
    return { done: false, message: reason(error) };
  }
}

export function reason(error: unknown): string {
  if (!navigator.onLine) return "You are offline. Check your internet connection, then try again.";
  if (unstable_isUnrecognizedActionError(error)) return "The website was updated. Copy what you wrote, then load this page again.";
  return "The website did not answer. Wait a moment, then try again.";
}
