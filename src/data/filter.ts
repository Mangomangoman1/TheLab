function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '')
}
export function matches(key: string, query: string) {
  const text = normalize(key)
  return query
    .trim()
    .split(/\s+/)
    .every((word) => text.includes(normalize(word)))
}
