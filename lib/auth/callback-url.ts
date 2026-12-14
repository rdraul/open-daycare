// Only internal, same-origin relative paths are honored as post-login
// destinations; anything else (external origin, protocol-relative, absolute
// URL) falls back to the feed.
export function safeCallbackUrl(raw: unknown): string {
  if (typeof raw !== "string") return "/";
  const value = raw.trim();
  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\")
  ) {
    return "/";
  }
  try {
    const url = new URL(value, "http://internal.invalid");
    if (url.origin !== "http://internal.invalid") return "/";
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return "/";
  }
}
