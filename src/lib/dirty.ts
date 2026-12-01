function describe(value: FormDataEntryValue): (string | number)[] {
  return typeof value === "string" ? [value] : [value.name, value.size];
}

export function formSnapshot(data: FormData): string {
  return JSON.stringify([...data.entries()].map(([name, value]) => [name, ...describe(value)]));
}
