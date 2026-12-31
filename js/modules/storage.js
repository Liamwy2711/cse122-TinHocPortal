export function readJson(key, fallback = null, storage = window.localStorage) {
  try {
    const value = storage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function writeJson(key, value, storage = window.localStorage) {
  storage.setItem(key, JSON.stringify(value));
}
