// Every sound is made on the spot. There are no recordings to download.

let audio, out

/** Browsers only allow sound after a tap, so this waits for the first one. */
function start() {
  if (!audio) {
    audio = new AudioContext()
    out = audio.createDynamicsCompressor()
    const volume = audio.createGain()
    volume.gain.value = 0.7
    out.connect(volume).connect(audio.destination)
  }
  if (audio.state === 'suspended') audio.resume()
  return audio
}

export const pitch = (note) => 440 * 2 ** ((note - 69) / 12)

const plucked = new Map()
/** Karplus-Strong: a burst of noise going round a loop as long as the string sounds like a plucked string. */
function pluckBuffer(note) {
  if (plucked.has(note)) return plucked.get(note)
  const rate = audio.sampleRate
  const size = Math.round(rate / pitch(note))
  const loop = Float32Array.from({ length: size }, () => Math.random() * 2 - 1)
  const buffer = audio.createBuffer(1, rate * 2.6, rate)
  const data = buffer.getChannelData(0)
  for (let i = 0, last = 0; i < data.length; i++) {
    const at = i % size
    data[i] = loop[at]
    loop[at] = 0.4975 * (loop[at] + last)
    last = data[i]
  }
  plucked.set(note, buffer)
  return buffer
}

let hiss
function noise() {
  if (!hiss) {
    hiss = audio.createBuffer(1, audio.sampleRate, audio.sampleRate)
    hiss.getChannelData(0).forEach((_, i, data) => { data[i] = Math.random() * 2 - 1 })
  }
  const source = audio.createBufferSource()
  source.buffer = hiss
  source.loop = true
  return source
}

function fade(level, length) {
  const gain = audio.createGain()
  const t = audio.currentTime
  gain.gain.setValueAtTime(level, t)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length)
  gain.connect(out)
  return gain
}

function filter(type, frequency, q = 1) {
  const f = audio.createBiquadFilter()
  f.type = type
  f.frequency.value = frequency
  f.Q.value = q
  return f
}

function hit(from, to, level, length, slap) {
  const t = audio.currentTime
  const tone = audio.createOscillator()
  tone.frequency.setValueAtTime(from, t)
  tone.frequency.exponentialRampToValueAtTime(to, t + length * 0.6)
  tone.connect(fade(level, length))
  tone.start(t)
  tone.stop(t + length)
  const skin = noise()
  skin.connect(filter('bandpass', from * 4, 0.8)).connect(fade(slap, 0.06))
  skin.start(t)
  skin.stop(t + 0.07)
}

function jingle(level) {
  const t = audio.currentTime
  const brass = noise()
  brass.connect(filter('highpass', 6500)).connect(fade(level * 0.5, 0.28))
  brass.start(t)
  brass.stop(t + 0.3)
  for (const f of [5230, 6870, 8410]) {
    const ring = audio.createOscillator()
    ring.type = 'square'
    ring.frequency.value = f * (0.98 + Math.random() * 0.04)
    ring.connect(fade(level * 0.05, 0.35))
    ring.start(t)
    ring.stop(t + 0.36)
  }
}

/** A sound that lasts as long as you hold it. Returns the way to stop it. */
function held(note, { waves, cut, level, attack, vibrato = 0, breath = 0 }) {
  const t = audio.currentTime
  const gain = audio.createGain()
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(level, t + attack)
  const tone = filter('lowpass', cut)
  tone.connect(gain).connect(out)
  const going = waves.map(([type, times, loud]) => {
    const wave = audio.createOscillator()
    const part = audio.createGain()
    wave.type = type
    wave.frequency.value = pitch(note) * times
    part.gain.value = loud
    wave.connect(part).connect(tone)
    wave.start(t)
    return wave
  })
  if (vibrato) {
    const wobble = audio.createOscillator()
    const depth = audio.createGain()
    wobble.frequency.value = 5.4
    depth.gain.setValueAtTime(0, t)
    depth.gain.linearRampToValueAtTime(vibrato, t + 0.5)
    wobble.connect(depth)
    going.forEach((wave) => depth.connect(wave.detune))
    wobble.start(t)
    going.push(wobble)
  }
  if (breath) {
    const air = noise()
    const soft = audio.createGain()
    soft.gain.value = breath
    air.connect(filter('bandpass', pitch(note) * 2, 2)).connect(soft).connect(gain)
    air.start(t)
    going.push(air)
  }
  return () => {
    const end = audio.currentTime
    gain.gain.cancelScheduledValues(end)
    gain.gain.setTargetAtTime(0, end, 0.05)
    going.forEach((source) => source.stop(end + 0.4))
  }
}

const VOICES = {
  drum: (n) => ({ na: () => hit(420, 390, 0.5, 0.35, 0.5), ta: () => hit(300, 270, 0.45, 0.16, 0.7), dhin: () => hit(150, 118, 0.9, 0.7, 0.25), ghin: () => hit(120, 66, 1, 0.55, 0.3) })[n](),
  shake: (n) => { if (n === 'skin') hit(210, 170, 0.5, 0.18, 0.6); jingle(n === 'skin' ? 0.35 : 0.8) },
  pluck: (n) => {
    const string = audio.createBufferSource()
    string.buffer = pluckBuffer(n)
    string.connect(filter('lowpass', 5200)).connect(fade(0.62, 2.6))
    string.start()
  },
  reed: (n) => held(n, { waves: [['sawtooth', 1, 0.5], ['sawtooth', 1.004, 0.4], ['square', 0.5, 0.18]], cut: 2300, level: 0.2, attack: 0.05 }),
  harp: (n) => held(n, { waves: [['square', 1, 0.35], ['sawtooth', 1.003, 0.35]], cut: 3400, level: 0.16, attack: 0.03, vibrato: 9 }),
  bow: (n) => held(n, { waves: [['sawtooth', 1, 0.6], ['sawtooth', 2.002, 0.18]], cut: 2700, level: 0.24, attack: 0.09, vibrato: 16 }),
  flute: (n) => held(n, { waves: [['sine', 1, 0.8], ['triangle', 2, 0.12]], cut: 5000, level: 0.34, attack: 0.07, vibrato: 11, breath: 0.12 }),
}

/** Plays one part of an instrument. Returns a way to stop it, for sounds that go on. */
export function play(instrument, n) {
  start()
  return VOICES[instrument.voice](instrument.notes[n]) ?? null
}
