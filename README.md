# Pamoja

A pack of party games for 2 to 8 phones. Cloudflare Worker, one Durable Object per room, plain HTML client, no build step.

## Run locally

    npm install
    npm run dev

Open the printed address on two or more phones on the same Wi-Fi.

## Deploy

    npx wrangler login
    npm run deploy

To serve it from a Neatkit subdomain, add this to `wrangler.jsonc` and deploy again:

    "routes": [{ "pattern": "play.yourdomain.com", "custom_domain": true }]

## Rules as built

- Cards 1 to 100, dealt fresh each level, `level` cards per player. Levels cap at 10 (fewer with big groups).
- You always play your lowest card. Playing while someone holds a lower card costs one life, and those lower cards are revealed and discarded.
- Lives equal the player count, minimum 3. Tune it in `deal()` in `src/worker.js`.
- The reveal screen continues by itself after 7 seconds.

## Known gaps

- Pamoja: a player who is offline or leaves for 20 seconds has their cards removed (no life lost) and is skipped on later deals until they rejoin. Every game except Secret Santa runs on timers. If a Santa draw stalls because someone is offline or never looks, the host taps Redraw, which drops offline players and draws again.
- No sound yet, and rooms are never cleaned up.
- Players are identified by an id stored in the browser. That is fine for family, not for strangers.

## Games

- **Pamoja** (2+ players): silent cards, described above.
- **Most Likely To** (3+): six rounds of voting with an animated reveal. Votes lock when everyone has voted or after 25 seconds.
- **Imposter** (3+): one player does not know the secret word. Hints, a vote, then a reveal. Up to 5 rounds, and nobody is the imposter twice.
- **Pick a Side** (3+): six rounds, half would-you-rathers and half hot takes ("Avocado: overrated or underrated?"). Everyone picks at once, then the smaller side is highlighted. The lone wolf is crowned at the end.
- **Who Wrote It** (3+): the host picks Silly (nothing personal), Family (personal, family friendly) or Spicy (cheeky, adults only). Everyone writes an anonymous answer, then guesses the author of each one. Players can pass on personal prompts. Answers are deleted when the game ends.
- **Spectrum** (3+): the clue giver sees a hidden spot between two poles and says a clue. Everyone else slides to guess, and every guess lands on the dial at the reveal.
- **Secret Santa** (3+): a private draw in one loop, so nobody gets themselves. Each phone can only see its own person, and the server forgets the draw when the host finishes it.
- **Pair Up** (2+): classic matching pairs. Everyone gets the same board of paired icons, peeks for a few seconds, then uncovers pairs on their own phone, all at once. Three boards (6, 8 and 10 pairs). A point per pair, plus 3, 2, 1 for the first three to finish. The board lives on each phone, which is fine for family but not cheat-proof.
- **Bomb Pass** (3+): a hidden fuse burns for 12 to 30 seconds. Pass the bomb, but never straight back. Whoever holds it takes a hit; fewest hits after 5 rounds wins.
- **Stop the Clock** (2+): the counter hides after two seconds, so stop it as close to the target as you can. Each phone times itself, so network lag never decides the winner.
- **Liar's Dice** (3+): five secret dice each. Bid, raise, or call liar. Loser of each challenge loses a die; last player standing wins. 30 seconds per turn, then the game forces a move.
- **Mafia** (5+): one mafia up to 5 players, two from 6. Doctor and detective are always in play. Everyone makes a night pick, including villagers, so nobody can be identified by timing. Day voting ends when everyone votes or after 90 seconds. Dead players see all roles and must stay silent.

## Layout

    src/worker.js          routing, room plumbing, lobby, reconnect
    src/games/mind.js      Pamoja server logic
    src/games/mlt.js       Most Likely To server logic and prompts
    src/games/mafia.js     Mafia server logic
    public/index.html      shell, lobby, connection handling
    public/games/*.js      one screen file per game

## Scripts

    npm install      # installs the pinned wrangler
    npm run dev      # local server, reachable from phones on your Wi-Fi
    npm test         # rule tests, plain Node
    npm run deploy

## Preview mode (practice alone)

`npm run preview` builds `public/preview.html`: the real client and the real game logic running in one page, one phone-sized frame per player. `npm run dev` and `npm run deploy` rebuild it first, so it is always current. Open `/preview.html` on the running app, or use the "Try it alone" link on the home screen. It tests screens and rules. It cannot tell you whether a game is fun.

## Git

    git init && git add . && git commit -m "First playable build"

`package-lock.json` should be committed. `public/preview.html` is generated and already ignored.

## Tonight standings

Every game awards 3, 2 and 1 points to its top three finishers (ties share a tier; Pamoja and Mafia award 2 to the winning side). Points carry across games until the room closes, and show in the lobby and on every end screen.

## Rules text

How-to-play text for every game lives in `public/games/rules.js`. It shows on the home screen, in the lobby for the selected game, and behind the Rules button during a game. Add an entry there when you add a game.
