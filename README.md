# Sound Garage

A music shop where every picture is an instrument you can play. Tap the madal, strum the guitar, bow the sarangi, then add it to your cart.

![The shop](docs/shop.png)

![More instruments](docs/instruments.png)

## What it does

- Eight instruments to play: madal, harmonium, sarangi, bansuri, guitar, ukulele, harmonica and tambourine
- Works by touch, mouse or keyboard, with several fingers at once
- A cart that is still there when you come back, with delivery worked out for you
- One small page with no libraries and no sound files to download

## Run it

```bash
python3 -m http.server 8000
```

Open http://localhost:8000. On a keyboard, press Tab to reach an instrument, then play it with A, S, D, F, G, H, J and K.

## Test it

You need Node.js 20 or newer.

```bash
node --test
```

One test checks that every part you can touch has a sound, and that every sound has a part.

## Put it online

It is a plain web page, so any host will do. On GitHub, open Settings, then Pages, and choose the `main` branch.

## How it is organised

```
instruments.js   what is sold, and the drawings
sound.js         makes every sound
cart.js          the sums
main.js          touch, keyboard and cart
style.css
tests/
```

## How the sounds work

There are no recordings. `sound.js` makes each one with the browser's Web Audio.

- **Guitar and ukulele** send a burst of noise round a loop the length of the string (the Karplus-Strong method)
- **Madal** is a tone that drops as the skin relaxes, with a short slap on top
- **Harmonium and harmonica** are two reeds tuned very slightly apart
- **Sarangi** is a rich wave with a slow wobble, like a finger on the string
- **Bansuri** is a pure wave with a little breath

## Limits

It is a demo shop. Orders are not sent anywhere, and nothing is really for sale.

## History

This began as a set of static pages by Keshav Thapa. They are in the commit history.
