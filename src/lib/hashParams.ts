export function getHashParam(hash: string, key: string): string | null {
  const normalized = hash.startsWith("#") ? hash.slice(1) : hash;
  if (!normalized) {
    return null;
  }
  const value = new URLSearchParams(normalized).get(key);
  return value && value.trim().length > 0 ? value : null;
}

export function setHashParam(hash: string, key: string, value: string | null): string {
  const normalized = hash.startsWith("#") ? hash.slice(1) : hash;
  const params = new URLSearchParams(normalized);
  if (value === null || value.trim().length === 0) {
    params.delete(key);
  } else {
    params.set(key, value);
  }
  return params.toString();
}
