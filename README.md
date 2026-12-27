# Sublica

[Sublica’s website](https://sublica.org/) is a small pixel-art world. Bounce across the bridge to explore four open-source projects, equip a traveler from the character sheet, enter local experiments, collect stamps, and save a postcard. The project directory links directly to upstream documentation and source.

## Run locally

Use Node.js 24.3 or newer within the 24.x line and npm.

```sh
npm ci
npm start
```

Open [the local site](http://127.0.0.1:4173/). Set `PORT` to change the preview port. The server binds to loopback.

## Verify and build

```sh
npm run check
npm run build
```

The check runs formatting, unit tests, a production build, and real Chrome interaction tests. Install Chrome or Chromium and set `CHROME_PATH` if needed. Tests use a fresh temporary browser profile.

The output in `dist/` is static. Its HTML includes CSS, artwork, and browser logic. Use HTTPS or localhost for Web Crypto. The four experiments run in the browser. No real messages are sent. The [documentation](docs/README.md) describes the examples and their scope.
