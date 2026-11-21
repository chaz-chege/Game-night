# Pamoja

A pack of party games for 2 to 8 phones. Built with Cloudflare Workers, one Durable Object per room, and a plain HTML client with no frontend build step.

## Quick start

```sh
npm install
npm run dev
```

Open the printed local URL on each phone over the same Wi-Fi. One phone creates the room, then share the room link or 4-character code.

## Deploy

```sh
npx wrangler login
npm run deploy
```

For a custom domain, add a route to `wrangler.jsonc` and deploy again:

```jsonc
"routes": [{ "pattern": "play.yourdomain.com", "custom_domain": true }]
```

## Games

| Game | Players | How it plays |
| --- | ---: | --- |
| Pamoja | 2+ | Silent cards. Play your lowest card in order without talking; playing too early costs a life. |
| Most Likely To | 3+ | Vote for who fits each prompt, then watch the votes land. |
| Mafia | 5+ | Secret roles, night actions, and day votes. Dead players stay silent. |
| Imposter | 3+ | Everyone sees a secret word except the imposter. Give hints, vote, repeat. |
| Pick a Side | 3+ | Everyone chooses between two options at once; the lone wolf is crowned. |
| Who Wrote It | 3+ | Write anonymous answers, then guess who wrote each one. Family/Silly/Spicy modes. |
| Spectrum | 3+ | One player sees a hidden spot on a scale and gives clues; everyone else guesses. |
| Secret Santa | 3+ | Private draw in one loop, so nobody gets themselves. The server forgets the draw when finished. |
| Pair Up | 2+ | Memorize paired icons, then race to uncover matches on your own phone. |
| Liar's Dice | 3+ | Secret dice, rising bids, and liar calls. Last player with dice wins. |
| Bomb Pass | 3+ | A hidden fuse burns while you pass the bomb. Fewest hits after 5 rounds wins. |
| Stop the Clock | 2+ | The counter hides after two seconds. Stop as close to the target as you can. |

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Builds the preview, then starts Wrangler locally on your Wi-Fi. |
| `npm run preview` | Builds `public/preview.html` for solo practice. |
| `npm test` | Runs the plain-Node rule tests. |
| `npm run deploy` | Builds the preview, then deploys to Cloudflare. |

## How it works

- `src/worker.js` routes `/ws` room connections to a Durable Object and owns the shared lobby, timers, reconnects, and per-player state filtering.
- `src/games/*.js` contains the server-side rules for each game.
- `public/index.html` is the app shell and lobby; `public/games/*.js` renders each game screen.
- The room state is authoritative on the server. Each phone receives only its own hand, role, target, or Secret Santa assignment.
- Durable Object alarms drive timed phases. Pamoja has a 20-second offline sweep so dropped players do not stall or cost the team lives.

## Pamoja rules

- Cards run from 1 to 100 and are dealt fresh each level.
- Players always play their lowest card.
- Playing while someone holds a lower card costs one life, reveals the lower cards, and discards them.
- Lives equal the player count, with a minimum of 3.
- Reveal screens advance automatically after 7 seconds.

## Preview mode

`npm run preview` builds a solo practice page from the real client and real room logic, with one phone-sized frame per player. `npm run dev` and `npm run deploy` rebuild it automatically.

Use it to check screens, timers, scoring, and rules. It cannot tell you whether a game is fun; that still needs real phones and real players.

## Known gaps

- This is tuned for family/friends, not public strangers: players are identified by a browser-stored id, there are no rate limits, and rooms are not garbage-collected yet.
- Pair Up and Stop the Clock trust the client for timing/progress; fine for family, not cheat-proof.
- Secret Santa has a host redraw for stalled draws, but no automatic timeout for a player who stays online and never looks.
- There is no sound yet.

## Layout

```text
src/worker.js          room routing, lobby, reconnects, shared plumbing
src/games/*.js         server rules for every game
public/index.html      app shell, lobby, connection handling
public/games/*.js      one screen file per game
scripts/build-preview.mjs  builds the solo preview page
test/run.mjs           plain-Node rule tests
```

`package-lock.json` is committed for reproducible installs. `public/preview.html`, `node_modules`, and `.wrangler` are generated and ignored.
