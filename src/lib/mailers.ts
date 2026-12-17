// Reference codes printed on mailers: two letters, a dash, then the letter's number (e.g. JW-10001).
export const CODE_RE = /^[A-Z]{2}-[A-Z0-9]{3,8}$/

/** Formats typing into "AB-12345": uppercases, keeps 2 letters, inserts the dash, then up to 8 characters. */
export function formatCode(raw: string) {
  const s = raw.toUpperCase().replace(/[^A-Z0-9]/g, '')
  let letters = ''
  let i = 0
  while (letters.length < 2 && i < s.length) { if (/[A-Z]/.test(s[i])) letters += s[i]; i++ }
  const rest = s.slice(i, i + 8)
  return rest ? `${letters}-${rest}` : letters
}

export type MailerProperty = {
  code?: string
  owner: string
  address: string
  city: string
  state: string
  zip: string
  county: string
  apn: string
  acres: string
  type: string
}

/**
 * Looks a reference code up in the mailer database. Set VITE_LOOKUP_ENDPOINT
 * (e.g. https://api.example.com/mailers/:code) once the backend exists; until then
 * it uses the 100 test mailers in src/data/test-mailers.json, and any other valid code maps to one of them.
 */
export async function lookupCode(code: string): Promise<MailerProperty | null> {
  if (!CODE_RE.test(code)) return null
  const base = import.meta.env.VITE_LOOKUP_ENDPOINT as string | undefined
  try {
    if (base) {
      const res = await fetch(base.replace(':code', encodeURIComponent(code)))
      return res.ok ? ((await res.json()) as MailerProperty) : null
    }
    const { default: rows } = await import('../data/test-mailers.json')
    const list = rows as MailerProperty[]
    const exact = list.find((r) => r.code === code)
    if (exact) return exact
    // testing: any correctly formatted code maps to one of the test lots (same code, same lot)
    let h = 0
    for (const ch of code) h = (h * 31 + ch.charCodeAt(0)) >>> 0
    return { ...list[h % list.length], code }
  } catch {
    return null
  }
}
