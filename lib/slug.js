// Route params can arrive raw, encoded, or (on some hosts) double-encoded.
// Decode until stable so every form resolves to the same Arabic slug; never throws.
export function decodeSlug(value = '') {
  let current = String(value)
  for (let i = 0; i < 3; i++) {
    let next
    try {
      next = decodeURIComponent(current)
    } catch {
      break
    }
    if (next === current) break
    current = next
  }
  return current.normalize('NFC').trim()
}
