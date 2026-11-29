/**
 * Post-login redirect target. Only relative paths inside /admin are allowed
 * (no protocol, no host, no "//" or backslash tricks) — prevents open redirects.
 */
export function safeAdminPath(next: string | null | undefined): string {
  if (!next || typeof next !== "string") return "/admin";
  if (!next.startsWith("/admin") || next.startsWith("//") || next.includes("\\")) return "/admin";
  try {
    const url = new URL(next, "http://local.invalid");
    if (url.origin !== "http://local.invalid") return "/admin";
    if (url.pathname !== "/admin" && !url.pathname.startsWith("/admin/")) return "/admin";
    if (url.pathname.startsWith("/admin/login")) return "/admin";
    return `${url.pathname}${url.search}`;
  } catch {
    return "/admin";
  }
}
