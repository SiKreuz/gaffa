const firstLetter = /[\p{L}\p{N}]/u;

function words(name: string): string[] {
  return name
    .trim()
    .split(/\s+/u)
    .filter((word) => firstLetter.test(word));
}

function letterOf(word: string | undefined): string {
  return word?.match(firstLetter)?.[0] ?? "";
}

export function initials(name: string, email = ""): string {
  const parts = words(name);
  if (parts.length === 0) {
    return letterOf(email).toUpperCase();
  }
  const last = parts.length > 1 ? letterOf(parts.at(-1)) : "";
  return `${letterOf(parts[0])}${last}`.toUpperCase();
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/u)[0] ?? "";
}
