# Easy Envelopes

Pick a card, make it yours, print it folded, then print an envelope to match. Made for the Epson WF-7840.

- `src/` holds the program and `static/` holds the icons and offline support.
- `node build.mjs` joins them into one page, `public/index.html`. No packages to install.
- Every push to `main` goes live on Vercel.

## Cards

- `src/cards.jsonl` holds the 900 cards, one per line. Fields: `o` occasion, `s` style, `f` front, `i` inside, `l` design, `p` colors, `a` drawings, `for` and `age` where they apply. Keep each `id` the same, since favorites and the record of who got what point to it.
- `src/carddraw.js` draws every design. `src/cardui.js` is the rack, the editor and the printing.
- `src/art3.js` has the drawings made for the cards. All words and drawings are original; keep it that way.
- A card is one letter sheet printed on both sides and folded once, 5.5 by 8.5 inches.

## Privacy

There is no server and no database. The address list is read in the browser and saved only in that browser (`localStorage`, key `easy-envelopes-v1`). The page's security policy blocks every data connection, so keep `connect-src 'none'` in `src/page.html`.

Never add an address list or a backup file to this repo.

## Before changing things

- Keep the storage key and the site address the same, or saved addresses will seem to vanish.
- `src/check.js` finds likely address mistakes using only what's in the page. Run nothing past an outside service.
- Printer facts (tray names, 10 envelope limit, 0.12 inch edge) come from Epson's User's Guide and live near the top of `src/app1.js`.

## Pictures

Every picture starts as a drawing in `src/art*.js` and is turned into a pen and watercolor painting by the scripts in `tools/` (`layers.mjs`, then `paint.py`; `scenes.py` and `washes.py` paint the backgrounds; `export.py` saves small web copies to `static/art/`). They expect to run in a work folder outside this one. `tools/hand.py` draws the hand lettering. A new drawing needs to be painted before it will show.

Cards live in `src/cards.jsonl`, one to a line. Keep each `id` as it is, because the "Sent to" labels depend on it. Check edits with `tools/check-cards.mjs`.
