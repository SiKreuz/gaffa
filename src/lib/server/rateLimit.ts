type Window = { startedAt: number; count: number };

type Limit = { limit: number; windowMs: number };

const maxKeys = 10_000;

export function rateLimiter({ limit, windowMs }: Limit) {
  const windows = new Map<string, Window>();

  function forget(now: number) {
    for (const [key, window] of windows) {
      if (now - window.startedAt >= windowMs) {
        windows.delete(key);
      }
    }
  }

  return (key: string, now = Date.now()): boolean => {
    if (windows.size >= maxKeys) {
      forget(now);
    }
    const current = windows.get(key);
    if (current === undefined || now - current.startedAt >= windowMs) {
      windows.set(key, { startedAt: now, count: 1 });
      return true;
    }
    current.count += 1;
    return current.count <= limit;
  };
}
