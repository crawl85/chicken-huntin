# Chicken Huntin’

Browser game, build V37. Includes game code, artwork, audio, and Cloudflare deployment files.

## Run locally

Serve the project directory over HTTP, for example with `python3 -m http.server 8080`, then open `http://localhost:8080`.

## Cloudflare Pages

The root contains the direct-upload site and `_worker.js`. For the online leaderboard, configure a D1 binding named `DB`. See [LEADERBOARD_SETUP.md](LEADERBOARD_SETUP.md).

## Check JavaScript

Run `npm run build` to check the game script syntax.
