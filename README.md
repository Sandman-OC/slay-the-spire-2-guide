# Slay the Spire 2 guide

An unofficial fan guide to Slay the Spire 2, checked against the main branch, game version v0.111.1 (Major Update #3), on 20 Dec 2026.

## Read it

Double-click `index.html`. It opens in any web browser with nothing to install, no server and no build step.

- Card, relic and potion names are coloured. Hover one to peek at it, or click or tap it to open it full size. Closing it leaves you where you were.
- The buttons at the top switch between light and dark and change the text size. The guide remembers both.
- Card pictures load from slaythespire.wiki.gg as you read. Without an internet connection, a drawn card with the same text shows instead.

## Pages

| Page | File |
|---|---|
| Home | `index.html` |
| Basics | `basics.html` |
| The Ironclad, Silent, Regent, Necrobinder and Defect | `ironclad.html`, `silent.html`, `regent.html`, `necrobinder.html`, `defect.html` |
| Compare and co-op | `compare.html` |
| Cheat sheets | `cheat-sheets.html` |
| Sources and credits | `sources.html` |

## Edit it

The guide text lives in `content/*.md`. After editing, rebuild the pages:

```
node tools/build-pages.js
```

`assets/cards-data.js` holds the card, relic and potion text. `tools/build-data.js` rebuilds it from the wiki's data exports and Mega Crit's patch notes; the file's header comment lists the inputs. Both scripts need only Node.js, with no packages.

`assets/app.js` links names to pictures in the browser, so a name added to the text is linked without a rebuild of the data.

## Credits

Slay the Spire 2, its names and its art belong to Mega Crit. Card, relic and potion text comes from slaythespire.wiki.gg under CC BY-SA 4.0. Card pictures are not stored here. The full list of sources and credits is on the Sources and credits page.
