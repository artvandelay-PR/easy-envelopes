# Easy Envelopes

Pick a name, pick a theme, print the envelope. Made for the Epson WF-7840.

- `src/` holds the program and `static/` holds the icons and offline support.
- `node build.mjs` joins them into one page, `public/index.html`. No packages to install.
- Every push to `main` goes live on Vercel.

## Privacy

There is no server and no database. The address list is read in the browser and saved only in that browser (`localStorage`, key `easy-envelopes-v1`). The page's security policy blocks every data connection, so keep `connect-src 'none'` in `src/page.html`.

Never add an address list or a backup file to this repo.

## Before changing things

- Keep the storage key and the site address the same, or saved addresses will seem to vanish.
- `src/check.js` finds likely address mistakes using only what's in the page. Run nothing past an outside service.
- Printer facts (tray names, 10 envelope limit, 0.12 inch edge) come from Epson's User's Guide and live near the top of `src/app1.js`.
