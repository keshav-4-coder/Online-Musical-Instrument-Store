import { change, check, clean, money, total } from './cart.js'
import { instruments } from './instruments.js'
import { play } from './sound.js'

const $ = (selector, inside = document) => inside.querySelector(selector)
const KEYS = 'asdfghjkl;'

// ---- The wall of instruments ----

$('#instruments').innerHTML = instruments.map((i) => `
  <li class="board ${i.wall}" data-id="${i.id}">
    <svg viewBox="0 0 600 420" role="group" aria-label="${i.name}. ${i.how}">${i.art}</svg>
    <div class="words">
      <h2>${i.name}</h2>
      <p>${i.about}</p>
      <p class="how">${i.how}</p>
      <div class="buy"><span class="price">${money(i.price)}</span><button type="button" data-add="${i.id}">Add to cart<span hidden> ${i.name}</span></button></div>
    </div>
  </li>`).join('')

/** Starts one part and returns a way to let go of it. */
function press(part) {
  const instrument = instruments.find((i) => i.id === part.closest('.board').dataset.id)
  const stop = play(instrument, Number(part.dataset.n))
  part.classList.remove('on')
  void part.getBoundingClientRect() // Starts the little movement again when a part is hit twice
  part.classList.add('on')
  let done = false
  return () => {
    if (done) return
    done = true
    stop?.()
    if (stop) part.classList.remove('on')
    else setTimeout(() => part.classList.remove('on'), 180)
  }
}

// Each finger holds its own part, and may slide from one to the next.
const fingers = new Map()
const wall = $('#instruments')

wall.addEventListener('pointerdown', (event) => {
  const svg = event.target.closest('svg')
  if (!svg || event.button) return
  event.preventDefault()
  event.target.releasePointerCapture?.(event.pointerId)
  // A strum often starts just above the strings, so the press counts even before it reaches a part
  const part = event.target.closest('.part')
  part?.focus({ preventScroll: true, focusVisible: false })
  fingers.set(event.pointerId, { part, let: part ? press(part) : null, svg })
})
window.addEventListener('pointermove', (event) => {
  const finger = fingers.get(event.pointerId)
  if (!finger) return
  const under = document.elementFromPoint(event.clientX, event.clientY)?.closest('.part')
  const part = under && finger.svg.contains(under) ? under : null
  if (part === finger.part) return
  finger.let?.()
  finger.part = part
  finger.let = part ? press(part) : null
})
for (const end of ['pointerup', 'pointercancel']) {
  window.addEventListener(end, (event) => {
    fingers.get(event.pointerId)?.let?.()
    fingers.delete(event.pointerId)
  })
}

// Keyboard: Enter or Space plays the part in focus. A, S, D and so on play the whole instrument.
const held = new Map()
window.addEventListener('keydown', (event) => {
  const focus = document.activeElement?.closest?.('.part')
  if (!focus || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
  const at = KEYS.indexOf(event.key.toLowerCase())
  const part = event.key === 'Enter' || event.key === ' ' ? focus : at >= 0 ? $(`[data-n="${at}"]`, focus.closest('svg')) : null
  if (!part) return
  event.preventDefault()
  held.get(event.code)?.()
  held.set(event.code, press(part))
})
window.addEventListener('keyup', (event) => {
  held.get(event.code)?.()
  held.delete(event.code)
})
window.addEventListener('blur', () => {
  held.forEach((stop) => stop())
  held.clear()
  fingers.forEach((finger) => finger.let?.())
  fingers.clear()
})

// ---- The cart ----

const store = {
  read() { try { return JSON.parse(localStorage.getItem('sound-garage-cart')) } catch { return null } },
  write(cart) { try { localStorage.setItem('sound-garage-cart', JSON.stringify(cart)) } catch { /* Private windows may refuse. The cart still works until the page closes. */ } },
}
let cart = clean(store.read(), instruments)
let quiet

function say(text) {
  $('#said').textContent = text
  $('#said').classList.add('up')
  clearTimeout(quiet)
  quiet = setTimeout(() => $('#said').classList.remove('up'), 2200)
}

function update(next) {
  cart = next
  store.write(cart)
  draw()
}

function draw() {
  const sums = total(cart, instruments)
  $('#count').textContent = sums.count
  const typed = Object.fromEntries(new FormData($('.order') ?? undefined))
  $('#cart-body').innerHTML = sums.count === 0 ? '<p>Nothing yet. Play something you like, then add it.</p>' : `
    ${sums.lines.map((l) => `<div class="line"><strong>${l.name}</strong><strong>${money(l.sum)}</strong>
      <div class="count"><button type="button" data-less="${l.id}" aria-label="One ${l.name} fewer">−</button><span>${l.quantity}</span><button type="button" data-more="${l.id}" aria-label="One ${l.name} more">+</button></div></div>`).join('')}
    <div class="sums"><span>Delivery in Nepal</span><span>${sums.delivery ? money(sums.delivery) : 'Free'}</span><span>Total</span><strong class="price">${money(sums.total)}</strong></div>
    <form class="order" novalidate><label for="name">Name</label><input id="name" name="name" autocomplete="name"><label for="phone">Mobile number</label><input id="phone" name="phone" type="tel" autocomplete="tel"><label for="address">Address</label><textarea id="address" name="address" rows="2" autocomplete="street-address"></textarea><p class="wrong" role="alert"></p><button>Order, and pay on delivery</button></form>`
  for (const [name, value] of Object.entries(typed)) if ($(`#${name}`)) $(`#${name}`).value = value
}

document.addEventListener('click', (event) => {
  const { add, more, less } = event.target.closest('button')?.dataset ?? {}
  if (add) {
    update(change(cart, add, 1))
    say(`${instruments.find((i) => i.id === add).name} is in your cart`)
  }
  if (more || less) {
    update(change(cart, more ?? less, more ? 1 : -1))
    ;($(more ? `[data-more="${more}"]` : `[data-less="${less}"]`) ?? $('#cart button')).focus()
  }
  if (event.target === $('#cart')) $('#cart').close()
})
$('.open-cart').addEventListener('click', () => { draw(); $('#cart').showModal() })
$('#cart').addEventListener('input', () => { if ($('.wrong')) $('.wrong').textContent = '' })
$('#cart').addEventListener('submit', (event) => {
  if (!event.target.matches('.order')) return
  event.preventDefault()
  const details = Object.fromEntries(new FormData(event.target))
  const wrong = check(details)
  if (wrong) {
    $('.wrong').textContent = wrong
    return
  }
  const { total: sum } = total(cart, instruments)
  update({})
  $('#cart-body').replaceChildren(Object.assign(document.createElement('p'), {
    textContent: `Thank you, ${details.name.trim()}. In a real shop, ${money(sum)} would be due when it reaches ${details.address.trim()}. This is a demo, so nothing was sent or saved.`,
  }))
})
draw()
