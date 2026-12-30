import { z } from "zod";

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

const loginFailures = ["refused", "unavailable"] as const;
export type LoginFailure = (typeof loginFailures)[number];

export function loginFailure(params: URLSearchParams): LoginFailure | null {
  if (!params.has("error")) {
    return null;
  }
  return z.enum(loginFailures).safeParse(params.get("error")).data ?? "refused";
}

export function failedLoginSearch(
  redirectTo: string | undefined,
  reason: LoginFailure = "refused",
): string {
  const target = safeRedirect(redirectTo ?? null);
  const error = reason === "refused" ? "?error" : `?error=${reason}`;
  return target === "/" ? error : `${error}&redirectTo=${encodeURIComponent(target)}`;
}
