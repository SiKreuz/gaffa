export function textAttributes<T extends object>(attributes: T): T {
  const text = Object.fromEntries(
    Object.entries(attributes)
      .filter(([name, value]) => typeof value === "function" && !name.startsWith("on"))
      .map(([name, value]) => [name, String(value)]),
  );
  return { ...attributes, ...text };
}
