/**
 * A small sliding-window limiter kept in memory. On Vercel each function
 * instance keeps its own counts, so this stops a person hammering the form
 * and caps runaway volume per instance; it is not a hard global quota.
 */
const hits = new Map<string, number[]>();

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((time) => now - time < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);

  // Keep the map from growing without bound.
  if (hits.size > 5000) {
    for (const [k, times] of hits) if (times.every((time) => now - time >= windowMs)) hits.delete(k);
  }
  return true;
}
