const safeProtocols = new Set(["http:", "https:", "mailto:", "tel:"]);

function protocolOf(href: string): string | undefined {
  try {
    return new URL(href).protocol;
  } catch {
    return undefined;
  }
}

export function isSafeHref(href: string): boolean {
  const protocol = protocolOf(href);
  return protocol === undefined || safeProtocols.has(protocol);
}
