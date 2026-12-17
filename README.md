# TD-07 · Dhaaga, the thread that ties

Manestream library site, **Teardown remix** track. A satirical concept page for Dhaaga ("thread"), an app
that does not exist: an AI twin of you sits through a million first meetings overnight, and in the morning
you get one name, one table and one time. Every person, number, price and quote on the page is invented
sample content, and the page reads no data.

**Built from:** the Akai Ito teardown study (`reverse-engineered/akaiito/`). Every section and every move is
unchanged: the boiling ink edges, the loader lines and Enter gate, the tilted nav with its squiggle and drawn
circle, the travelling thread under the header, the knot on the progress line, the dock, the hero radar, the
night city, the scroll-speed marquees, the three phones, Act I, the pinned turning point, the services and
twin scanner, the live quiz, Hall 7's watching heads, the math, the 900-dot model, the simulation sidebar and
its six scenes (rain, falling boxes, meteor rewind, clock, fifty years, redacted), the finale invite, pricing
and the live clock. Only the dress changed: palette, type, copy, names, prices and meta.

## What changed

| | Teardown study | TD-07 Dhaaga |
| --- | --- | --- |
| Paper and panels | grey paper `#ECEAE4`, `#DCD9CC` | warm parchment `#F4ECDD`, `#E6DCC8` |
| Ink | near black `#111` | deep indigo `#1A1238` |
| Thread and accent | red `#E5322B` | kumkum pink `#E0267D` |
| Night city | grey-black | indigo night, same lit windows |
| Type | Inter Tight, DM Mono | Schibsted Grotesk, Martian Mono |
| Idea | twin goes on a million dates | twin sits through a million rishta meetings |
| Match | a made-up first name, 2.1 km away | Meera, 29, architect, Pune (made up) |
| The day | Thursday dinner, 8 PM | Sunday lunch, 1 PM |
| Act I | swipes and dating-app pings | biodatas and family pings |
| Falling boxes | Swedish flat-pack names | ALMARI, DIWAN, RACK, SHELF |
| Marquee | Japanese for "red thread" | धागा, "the thread that ties" |
| Pricing | dollars | ₹0, ₹999 per lunch, ₹1,499 a month |
| Footer | study credit | "A Manestream demo site. Dhaaga doesn't exist, and nobody's data was read." |

## Run it

```
python3 -m http.server 8080
```

`npm install && npm run build` writes `dist/` with GSAP, ScrollTrigger, Lenis, matter-js and the fonts copied
from npm. The local `vendor/` and `fonts/` folders hold the same files, so the page also runs without a build.

## Checks

- jsdom smoke test: the same ScrollTrigger count as the study, no script errors, with and without reduced motion.
- No study names left in the public HTML, CSS or JS.
- `noindex` stays on while the site is a demo.
