const safeProtocols = new Set(["http:", "https:", "mailto:", "tel:"]);

export function isSafeHref(href: string): boolean {
  if (!URL.canParse(href)) {
    return true;
  }
  return safeProtocols.has(new URL(href).protocol);
}
