# Happy Anniversary, locked edition ♥

A private one-page scroll story for 10 December. Everything personal (the letter, names, captions, the two tickets, photos and the song) is **encrypted with the code** from her ticket. The files in this repository are scrambled data. They only become the page in the browser after the right code is typed.

```
docs/      ← the website (GitHub Pages serves this folder)
tools/     ← lock.mjs: encrypts private/ into docs/vault/
private/   ← your originals: config.js, photos/, music/   NOT in git (.gitignore)
```

## Every time you change something
1. Edit `private/config.js` (texts, letter, captions, tickets, dates), and/or put photos in `private/photos` as `01` … `10` (jpg, jpeg, png, webp or gif).
2. In this folder run:
   ```
   node tools/lock.mjs
   ```
   It asks for the code and rebuilds `docs/vault/`. Needs Node 18+, no packages.
3. Commit and push:
   ```
   git add docs && git commit -m "Update vault" && git push
   ```

## Languages (English / Ελληνικά)
The EN · ΕΛ switch sits at the top of the page and on the code screen, and the choice is remembered.
- Page words (buttons, titles, hints): `docs/js/i18n.js`.
- Personal texts (letter, captions, story, tickets): the `el: { … }` block at the end of `private/config.js`. Anything left out there shows in English. Run the lock tool after editing it.

## Publish on GitHub Pages (once)
Repository **Settings → Pages → Source: GitHub Actions**. After that, every push to `main` deploys `docs/` automatically (`.github/workflows/pages.yml`, which also refuses to publish if anything unencrypted slipped in).
The site then lives at `https://stylhco.github.io/HappyAnniversary/`.

## How safe is it?
- Without the code nobody can read the letter, see the photos or find your names, even in the repo. AES-256-GCM, key from the code via PBKDF2 (400 000 rounds).
- It's only as strong as the code. A date can be guessed by someone who knows you; a longer code (e.g. `dino-museum-forever`) is stronger. Re-run the tool with the new code and tell her.
- Public: the empty page design and the number of photo files.
- `private/` must never be committed. Check `git status` before pushing. If it ever gets pushed, history keeps it: make a fresh repository.
- Unlocks over https (GitHub Pages), `localhost`, or straight from the file, but not over plain `http://192.168…`.

## Photos from the phone (optional)
Menu → **Photos (curator)** → PIN from `config.js`. Saved on that phone only, never uploaded.
To make a phone photo permanent for everyone: tap **Save file** next to it (downloads `01.jpg` … `10.jpg`), put the file in `private/photos`, run `node tools/lock.mjs` and push.

## Try it locally
Double-click `docs/index.html`, or `cd docs && python3 -m http.server 8080` → `http://localhost:8080`.

## Credits
Fonts: Anton, Instrument Serif, Caveat, Inter, Space Mono, Abril Fatface (Google Fonts). Smooth scrolling: Lenis. Sounds: Web Audio API.
