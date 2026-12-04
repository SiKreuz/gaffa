import { now } from "./clock";

type Window = { startedAt: number; count: number };

type Limit = { limit: number; windowMs: number };

const maxKeys = 10_000;

export function rateLimiter({ limit, windowMs }: Limit) {
  const windows = new Map<string, Window>();

  function forget(at: number) {
    for (const [key, window] of windows) {
      if (at - window.startedAt >= windowMs) {
        windows.delete(key);
      }
    }
  }

  return (key: string, at = now().epochMilliseconds): boolean => {
    if (windows.size >= maxKeys) {
      forget(at);
    }
    const current = windows.get(key);
    if (current === undefined || at - current.startedAt >= windowMs) {
      windows.set(key, { startedAt: at, count: 1 });
      return true;
    }
    current.count += 1;
    return current.count <= limit;
  };
}
