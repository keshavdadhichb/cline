// Simple in-memory cache with TTL
const cache = new Map();

export function getCached(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiry) {
    cache.delete(key);
    return null;
  }
  return entry.data;
}

export function setCache(key, data, ttlMs = 3600000) {
  cache.set(key, {
    data,
    expiry: Date.now() + ttlMs,
    createdAt: new Date().toISOString(),
  });
}

export function clearCache() {
  cache.clear();
}

export function getCacheInfo() {
  const entries = {};
  for (const [key, entry] of cache.entries()) {
    entries[key] = {
      createdAt: entry.createdAt,
      expiresIn: Math.max(0, Math.round((entry.expiry - Date.now()) / 1000)) + 's',
    };
  }
  return entries;
}
