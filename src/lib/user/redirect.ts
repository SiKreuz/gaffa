const base = "https://gaffa.invalid";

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

export function failedLoginSearch(redirectTo: string | undefined): string {
  const target = safeRedirect(redirectTo ?? null);
  return target === "/" ? "?error" : `?error&redirectTo=${encodeURIComponent(target)}`;
}
