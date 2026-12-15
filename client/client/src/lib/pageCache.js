// Keeps page data in memory while you move around the site.
// Saved data is only used again if the key still matches, like the same user and resume.
let cache = {}

export function readCache(name, key) {
  return cache[name]?.key === key ? cache[name].value : undefined
}

export function writeCache(name, key, value) {
  cache[name] = { key, value }
}

export function clearCache() {
  cache = {}
}
