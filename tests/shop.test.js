import assert from 'node:assert/strict'
import { test } from 'node:test'
import { change, check, clean, money, total } from '../cart.js'
import { instruments } from '../instruments.js'
import { pitch } from '../sound.js'

const shop = [{ id: 'a', name: 'A', price: 5000 }, { id: 'b', name: 'B', price: 125000 }]

test('money uses Nepali commas', () => assert.equal(money(125000), 'Rs 1,25,000'))

test('delivery is free from Rs 15,000', () => {
  assert.deepEqual([total({}, shop).total, total({ a: 2 }, shop).total, total({ a: 3 }, shop).total], [0, 10200, 15000])
})

test('changing quantities never goes below none or above nine', () => {
  assert.deepEqual(change({ a: 1 }, 'a', -1), {})
  assert.deepEqual(change({ a: 9 }, 'a', 1), { a: 9 })
  assert.deepEqual(change({}, 'b', 1), { b: 1 })
})

test('a damaged saved cart is cleaned up', () => {
  assert.deepEqual(clean({ a: '3', b: -2, gone: 4 }, shop), { a: 3 })
  assert.deepEqual(clean({ a: 500, b: 'x' }, shop), { a: 9 })
  assert.deepEqual([clean(null, shop), clean('nonsense', shop)], [{}, {}])
})

test('orders need a name, a Nepali mobile number and an address', () => {
  const good = { name: 'Sita', phone: '98000-00000', address: 'Maitidevi' }
  assert.equal(check(good), null)
  assert.match(check({ ...good, name: ' ' }), /name/)
  assert.match(check({ ...good, phone: '12345' }), /mobile/)
  assert.match(check({ ...good, address: 'x' }), /address/)
})

test('every part you can touch has a sound, and every sound has a part', () => {
  for (const { name, art, notes } of instruments) {
    const parts = [...art.matchAll(/data-n="(\d+)"/g)].map((m) => Number(m[1])).sort((a, b) => a - b)
    assert.deepEqual(parts, notes.map((_, i) => i), name)
  }
})

test('A above middle C is 440', () => assert.deepEqual([pitch(69), pitch(57)], [440, 220]))
