# Global Top-50 Leaderboard Setup

The game includes a Cloudflare Worker endpoint at `/api/leaderboard` and uses a
D1 database binding named `DB`. Scores are never silently stored only in the
browser: if the binding is missing, the game clearly reports that the online
leaderboard is offline.

## Cloudflare setup

1. Create a D1 database named `chicken-huntin-leaderboard` in the Cloudflare dashboard.
2. Open the Chicken Huntin' Pages project, then go to **Settings → Bindings**.
3. Add a **D1 database binding** with the variable name `DB` and select the
   database you created.
4. Redeploy by uploading this complete ZIP again. The root `_worker.js` works
   with dashboard drag-and-drop deployments and creates the leaderboard table
   automatically on its first request.

To verify it, visit `/api/leaderboard` on the live domain. A working setup
returns `{"scores":[]}` (or the current scores). A database error means the
binding name is missing, misspelled, or the site has not been redeployed since
the binding was added.

The server accepts multiple scores from the same player name. After every
submission it retains the highest 50 entries and removes only entries ranked
below position 50.
