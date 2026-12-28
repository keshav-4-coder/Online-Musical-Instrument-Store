// What the shop sells. Each picture is made of parts you can play: anything with data-n makes sound number n.

const INK = '#1a1333'
const line = (w = 6) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const part = (n, name, inside) => `<g class="part" data-n="${n}" tabindex="0" role="button" aria-label="${name}">${inside}</g>`
const range = (n) => Array.from({ length: n }, (_, i) => i)

// One petal border, painted around round things the way truck painters do
const petals = (cx, cy, rx, ry, count, fill) =>
  range(count).map((i) => {
    const a = (i / count) * Math.PI * 2
    return `<circle cx="${(cx + rx * Math.cos(a)).toFixed(1)}" cy="${(cy + ry * Math.sin(a)).toFixed(1)}" r="6" fill="${fill}"/>`
  }).join('')

// Strings run left to right, so dragging down strums them
const strings = (names, y, gap, from, to, colour = '#fff') =>
  names.map((name, i) => part(i, `${name} string`,
    `<rect class="hit" x="${from}" y="${y + i * gap - gap / 2}" width="${to - from}" height="${gap}"/><path class="string" d="M${from} ${y + i * gap}H${to}" stroke="${colour}" stroke-width="${5 - i * (3 / names.length)}"/>`)).join('')

function madal() {
  const head = (cx, rx, ry, first, side) =>
    petals(cx, 210, rx + 15, ry + 15, 26, '#ffb400') +
    part(first, `${side} side, edge`, `<ellipse cx="${cx}" cy="210" rx="${rx}" ry="${ry}" fill="#fff3d6" ${line(8)}/>`) +
    part(first + 1, `${side} side, middle`, `<ellipse cx="${cx}" cy="210" rx="${rx * 0.5}" ry="${ry * 0.5}" fill="${INK}"/><ellipse cx="${cx}" cy="210" rx="${rx * 0.26}" ry="${ry * 0.26}" fill="none" stroke="#ffb400" stroke-width="4"/>`)
  const laces = range(7).map((i) => { const y = 92 + i * 39; return `<path d="M210 ${y}L388 ${y + 20}M388 ${y - 19}L210 ${y}" stroke="#ffb400" stroke-width="5"/>` }).join('')
  return `<path d="M150 96Q300 30 452 72L452 348Q300 390 150 324Z" fill="#1b4fa8" ${line(8)}/><g clip-path="inset(0)">${laces}</g>` + head(150, 92, 122, 0, 'Small') + head(452, 112, 146, 2, 'Big')
}

function harmonium() {
  const white = range(8).map((i) => part(i, ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'High C'][i], `<rect class="key" x="${78 + i * 56}" y="236" width="54" height="132" rx="5" fill="#fff" ${line(5)}/>`)).join('')
  const black = [0, 1, 3, 4, 5].map((i, k) => part(8 + k, ['C sharp', 'D sharp', 'F sharp', 'G sharp', 'A sharp'][k], `<rect class="key" x="${116 + i * 56}" y="236" width="34" height="78" rx="4" fill="${INK}"/>`)).join('')
  const folds = range(9).map((i) => `<path d="M${100 + i * 25} ${70 - (i % 2) * 10}V150" stroke="${i % 2 ? '#ffb400' : INK}" stroke-width="6"/>`).join('')
  return `<path d="M84 66H318L334 154H68Z" fill="#d7263d" ${line()}/>${folds}<rect x="44" y="150" width="516" height="236" rx="14" fill="#9c4a1a" ${line(8)}/><rect x="64" y="170" width="476" height="46" rx="8" fill="#ffb400" ${line(5)}/>${range(6).map((i) => `<circle cx="${106 + i * 78}" cy="193" r="11" fill="#d7263d" ${line(4)}/>`).join('')}${white}${black}`
}

function bansuri() {
  const holes = ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', 'High Sa'].map((name, i) => part(i, name, `<circle class="hit" cx="${246 + i * 40}" cy="210" r="36"/><ellipse class="hole" cx="${246 + i * 40}" cy="210" rx="13" ry="16" fill="${INK}"/>`)).join('')
  const bands = [70, 182, 556].map((x) => `<rect x="${x}" y="173" width="17" height="74" fill="#d7263d" ${line(4)}/>`).join('')
  return `<g transform="rotate(-9 300 210)"><rect x="22" y="178" width="566" height="64" rx="30" fill="#ffd36b" ${line(8)}/><path d="M50 194H560" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>${bands}<ellipse cx="124" cy="210" rx="17" ry="13" fill="${INK}"/>${holes}<path d="M573 246q26 40 6 84M573 246q-10 46 -30 74" fill="none" stroke="#d7263d" stroke-width="7" stroke-linecap="round"/></g>`
}

function sarangi() {
  return `<path d="M36 182H300Q318 120 372 132Q400 60 482 74Q572 92 572 210T482 346Q400 360 372 288Q318 300 300 238H36Z" fill="#9c4a1a" ${line(8)}/><path d="M392 210Q392 110 482 112Q540 122 540 210T482 308Q392 310 392 210Z" fill="#fff3d6" ${line(5)}/>${range(4).map((i) => `<path d="M${66 + i * 34} ${i % 2 ? 240 : 150}v30" stroke="#ffb400" stroke-width="15" stroke-linecap="round"/>`).join('')}<rect x="456" y="150" width="14" height="120" rx="4" fill="#d7263d" ${line(4)}/>${strings(['Low Sa', 'Pa', 'High Sa', 'High Pa'], 189, 14, 60, 540, '#ffb400')}`
}

const guitarBody = (fill) => `<path d="M262 210C262 92 372 104 398 142C424 60 584 60 584 210S424 360 398 278C372 316 262 328 262 210Z" fill="${fill}" ${line(8)}/>`

function guitar() {
  return `${guitarBody('#c2611f')}<rect x="8" y="168" width="330" height="84" fill="#5b2a10" ${line()}/>${range(6).map((i) => `<path d="M${44 + i * 44} 168V252" stroke="#ffd36b" stroke-width="4"/>`).join('')}<circle cx="386" cy="210" r="46" fill="${INK}"/>${petals(386, 210, 58, 58, 22, '#ffb400')}<rect x="492" y="156" width="20" height="108" rx="5" fill="${INK}"/>${strings(['Low E', 'A', 'D', 'G', 'B', 'High E'], 177, 13.2, 8, 502)}`
}

function ukulele() {
  return `${guitarBody('#0f8a5f')}<rect x="54" y="176" width="270" height="68" fill="#5b2a10" ${line()}/><path d="M54 168L8 150V270L54 252Z" fill="#5b2a10" ${line()}/>${range(5).map((i) => `<path d="M${92 + i * 46} 176V244" stroke="#ffd36b" stroke-width="4"/>`).join('')}<circle cx="384" cy="210" r="40" fill="${INK}"/>${petals(384, 210, 52, 52, 18, '#f06aa6')}<rect x="488" y="164" width="18" height="92" rx="5" fill="${INK}"/>${strings(['G', 'C', 'E', 'A'], 187, 15.4, 24, 496)}`
}

function harmonica() {
  const names = ['C', 'E', 'G', 'High C', 'High E', 'High G', 'Top C', 'Top E']
  const holes = names.map((name, i) => part(i, name, `<rect class="hole" x="${76 + i * 57}" y="176" width="50" height="68" rx="6" fill="${INK}"/>`)).join('')
  return `<rect x="26" y="92" width="548" height="236" rx="34" fill="#c9d3df" ${line(8)}/><path d="M48 150H552M48 270H552" stroke="${INK}" stroke-width="5"/><rect x="60" y="164" width="480" height="92" rx="10" fill="#d7263d" ${line(5)}/>${holes}${range(9).map((i) => `<circle cx="${76 + i * 56}" cy="122" r="7" fill="${i % 2 ? '#d7263d' : '#1b4fa8'}"/><circle cx="${76 + i * 56}" cy="298" r="7" fill="${i % 2 ? '#1b4fa8' : '#d7263d'}"/>`).join('')}`
}

function tambourine() {
  const jingles = range(8).map((i) => { const a = (i / 8) * Math.PI * 2 + 0.39; const x = 300 + 158 * Math.cos(a), y = 210 + 158 * Math.sin(a); return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="27" ry="27" fill="#ffd36b" ${line(5)}/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${INK}"/>` }).join('')
  return part(1, 'Jingles', `<circle cx="300" cy="210" r="172" fill="#1b4fa8" ${line(8)}/>${jingles}`) + part(0, 'Skin', `<circle cx="300" cy="210" r="128" fill="#fff3d6" ${line(6)}/>${petals(300, 210, 92, 92, 24, '#d7263d')}${petals(300, 210, 62, 62, 14, '#0f8a5f')}<circle cx="300" cy="210" r="26" fill="#ffb400" ${line(5)}/>`)
}

export const instruments = [
  { id: 'madal', name: 'Madal', price: 4800, wall: 'red', about: 'The drum at the heart of Nepali folk songs. Hand-carved, with a deep side and a bright side.', how: 'Tap the edges and the middles.', voice: 'drum', notes: ['na', 'ta', 'dhin', 'ghin'], art: madal() },
  { id: 'harmonium', name: 'Harmonium', price: 18500, wall: 'gold', about: 'For bhajans, classes and singing at home. Folds away into its own case.', how: 'Hold the keys, or slide across them.', voice: 'reed', notes: [60, 62, 64, 65, 67, 69, 71, 72, 61, 63, 66, 68, 70], art: harmonium() },
  { id: 'sarangi', name: 'Sarangi', price: 9200, wall: 'blue', about: 'The singing fiddle of the Gandharba musicians, cut from a single piece of wood.', how: 'Hold a string to bow it.', voice: 'bow', notes: [55, 62, 67, 74], art: sarangi() },
  { id: 'bansuri', name: 'Bansuri', price: 1200, wall: 'green', about: 'A bamboo flute tuned by hand. Light enough to carry up a hill.', how: 'Hold a hole to blow.', voice: 'flute', notes: [67, 69, 71, 72, 74, 76, 78, 79], art: bansuri() },
  { id: 'guitar', name: 'Acoustic guitar', price: 14500, wall: 'pink', about: 'A full-size guitar with a warm, even sound. Comes with a bag and spare strings.', how: 'Drag down to strum.', voice: 'pluck', notes: [40, 47, 52, 56, 59, 64], art: guitar() },
  { id: 'ukulele', name: 'Ukulele', price: 5600, wall: 'gold', about: 'Four soft strings that are kind to small hands and new players.', how: 'Drag down to strum.', voice: 'pluck', notes: [67, 60, 64, 69], art: ukulele() },
  { id: 'harmonica', name: 'Harmonica', price: 1850, wall: 'blue', about: 'Eight clean notes in the key of C, for a shirt pocket.', how: 'Slide across the holes.', voice: 'harp', notes: [60, 64, 67, 72, 76, 79, 84, 88], art: harmonica() },
  { id: 'tambourine', name: 'Tambourine', price: 2100, wall: 'green', about: 'Real skin and eight pairs of brass jingles. Everyone can join in.', how: 'Hit the skin or the jingles.', voice: 'shake', notes: ['skin', 'jingle'], art: tambourine() },
]
