/** The admin page to open after the login. Anything that is not one of them becomes the overview. */
export function adminAddress(value: unknown): string {
  if (typeof value !== "string" || value.length > 500 || !URL.canParse(value, "http://here")) return "/admin";
  const { origin, pathname, search } = new URL(value, "http://here");
  const known = /^\/admin(\/(reports|numbers|versions|notifications|settings))?$/.test(pathname);
  return origin === "http://here" && known ? pathname + search : "/admin";
}

export function loginAddress(here: string): string {
  return here === "/admin" ? "/admin/login" : `/admin/login?${new URLSearchParams({ to: here })}`;
}
