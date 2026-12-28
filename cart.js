// The sums. Nothing here knows about the page, so it can be tested alone.

export const MOST = 9
export const FREE_FROM = 15000
export const DELIVERY = 200

/** Rs 1,25,000 */
export const money = (rupees) => 'Rs ' + rupees.toLocaleString('en-IN')

/** Whatever was stored, turned into something safe to use: { id: quantity }. */
export function clean(stored, instruments) {
  const cart = {}
  for (const { id } of instruments) {
    const quantity = Math.trunc(Number(stored?.[id]))
    if (quantity > 0) cart[id] = Math.min(quantity, MOST)
  }
  return cart
}

export function change(cart, id, by) {
  const quantity = Math.min(MOST, (cart[id] ?? 0) + by)
  const { [id]: _, ...rest } = cart
  return quantity > 0 ? { ...rest, [id]: quantity } : rest
}

export function total(cart, instruments) {
  const lines = instruments.filter(({ id }) => cart[id]).map((i) => ({ ...i, quantity: cart[i.id], sum: i.price * cart[i.id] }))
  const items = lines.reduce((sum, l) => sum + l.sum, 0)
  const delivery = items === 0 || items >= FREE_FROM ? 0 : DELIVERY
  return { lines, items, delivery, total: items + delivery, count: lines.reduce((sum, l) => sum + l.quantity, 0) }
}

/** Returns what is wrong, or null. */
export function check({ name, phone, address }) {
  if (!name.trim()) return 'Add your name.'
  if (!/^(\+?977)?9\d{9}$/.test(phone.replace(/[\s-]/g, ''))) return 'Enter a Nepali mobile number with 10 digits, starting with 9.'
  if (address.trim().length < 5) return 'Add the full address to deliver to.'
  return null
}
