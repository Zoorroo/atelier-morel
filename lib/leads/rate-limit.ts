type Bucket = { timestamps: number[] };

const buckets = new Map<string, Bucket>();

export function rateLimit(
  key: string,
  now = Date.now(),
  options?: { limit?: number; windowMs?: number },
): { ok: true } | { ok: false; retryAfterMs: number } {
  const limit = options?.limit ?? Number(process.env.RATE_LIMIT_MAX ?? 8);
  const windowMs = options?.windowMs ?? 10 * 60 * 1000;
  const current = buckets.get(key) ?? { timestamps: [] };
  const fresh = current.timestamps.filter((timestamp) => now - timestamp < windowMs);
  if (fresh.length >= limit) {
    buckets.set(key, { timestamps: fresh });
    const oldest = fresh[0] ?? now;
    return { ok: false, retryAfterMs: windowMs - (now - oldest) };
  }
  fresh.push(now);
  buckets.set(key, { timestamps: fresh });
  return { ok: true };
}

export function resetRateLimit(): void {
  buckets.clear();
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "local";
  return request.headers.get("x-real-ip") || "local";
}
