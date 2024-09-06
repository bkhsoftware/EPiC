// cache.js

const cache = new Map();

export function setCache(key, value, ttl = 60000) {
  const item = {
    value,
    expiry: Date.now() + ttl,
  };
  cache.set(key, item);
}

export function getCache(key) {
  const item = cache.get(key);
  if (!item) return null;
  if (Date.now() > item.expiry) {
    cache.delete(key);
    return null;
  }
  return item.value;
}
