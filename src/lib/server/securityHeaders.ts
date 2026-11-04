type SecurityConfig = { oidcIssuer: string; origin: string };

const cspHeader = "content-security-policy";

function formAction(oidcIssuer: string): string {
  const sources = oidcIssuer === "" ? ["'self'"] : ["'self'", new URL(oidcIssuer).origin];
  return `form-action ${sources.join(" ")}`;
}

export function applySecurityHeaders(headers: Headers, config: SecurityConfig): void {
  const csp = headers.get(cspHeader);
  if (csp !== null) {
    headers.set(cspHeader, `${csp}; ${formAction(config.oidcIssuer)}`);
  }
  headers.set("x-content-type-options", "nosniff");
  headers.set("referrer-policy", "strict-origin-when-cross-origin");
  headers.set("permissions-policy", "camera=(), microphone=(), geolocation=()");
  if (new URL(config.origin).protocol === "https:") {
    headers.set("strict-transport-security", "max-age=63072000; includeSubDomains");
  }
}
