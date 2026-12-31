# Eira

Personal life app: Headquarters home page with your own folders, a clock and focus timer, tasks with live ETA, habits, journal, a book shelf and reader, Kharcha Book and money, a 10 PM check-in lock, and Ask Eira (Gemini).

- Android app (APK) built by GitHub Actions on every push to `main` (Capacitor 8).
- Laptop version served by GitHub Pages from the same code.
- Sync through your own Firebase (email sign-in + Firestore). AI through your own Gemini key, stored only on the device.

Setup and updating: see [SETUP.md](SETUP.md).

| Path | What it is |
|---|---|
| `www/index.html` | The whole app (UI + logic) |
| `www/headquarters.js` | The Headquarters home page (folders, priorities, calendar) |
| `www/books.js` | The Books page and reader (PDF, EPUB, TXT) |
| `www/config.js` | Firebase settings for sync |
| `src/native.js` | Phone features + Firebase, bundled into `www/vendor/eira-native.js` |
| `android-res/` | App icons, splash and the share-to-Eira handler |
| `scripts/` | Build, Android patch, signing and icon scripts |
| `.github/workflows/build.yml` | Builds the APK release and the laptop site |
| `keys/` | Your signing key. Never committed; keep a backup |
