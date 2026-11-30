const loopbackHosts = new Set(["localhost", "127.0.0.1", "[::1]"]);

const claudeHosts = new Set(["claude.ai", "claude.com"]);

export const codeLifetime = 60 * 1000;
export const accessLifetime = 60 * 60 * 1000;
export const refreshLifetime = 30 * 24 * 60 * 60 * 1000;

function parsedUrl(uri: string): URL | undefined {
  return URL.canParse(uri) ? new URL(uri) : undefined;
}

function isLoopback(url: URL): boolean {
  return url.protocol === "http:" && loopbackHosts.has(url.hostname);
}

export function isAllowedRedirectUri(uri: string): boolean {
  const url = parsedUrl(uri);
  if (url?.hash !== "" || uri.includes("#")) {
    return false;
  }
  return (url.protocol === "https:" && claudeHosts.has(url.hostname)) || isLoopback(url);
}

function withoutPort(url: URL): string {
  const copy = new URL(url);
  copy.port = "";
  return copy.href;
}

function matches(registered: string, presented: string): boolean {
  if (registered === presented) {
    return true;
  }
  const want = parsedUrl(registered);
  const got = parsedUrl(presented);
  if (want === undefined || got === undefined || !isLoopback(want) || !isLoopback(got)) {
    return false;
  }
  return withoutPort(want) === withoutPort(got);
}

export function redirectMatches(registered: readonly string[], presented: string): boolean {
  return registered.some((uri) => matches(uri, presented));
}
