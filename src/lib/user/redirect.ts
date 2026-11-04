const base = "https://gigorga.invalid";

export function safeRedirect(target: string | null): string {
  if (target === null || !target.startsWith("/")) {
    return "/";
  }
  const url = new URL(target, base);
  if (url.origin !== base || url.pathname.startsWith("//")) {
    return "/";
  }
  return url.pathname + url.search + url.hash;
}
