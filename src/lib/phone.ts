export const PHONE_DISPLAY = '(561) 221-2562'
export const PHONE_TEL = 'tel:+15612212562'

/** Formats typing into (555) 555-5555. Drops a leading US country code. */
export function formatPhone(v: string) {
  let d = v.replace(/\D/g, '')
  if (d.length > 10 && d.startsWith('1')) d = d.slice(1)
  d = d.slice(0, 10)
  if (d.length === 0) return ''
  if (d.length < 4) return `(${d}`
  if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`
}
