# Nani Next

Loud, silly party games for the whole family: Christmas, New Year, birthdays, or no reason at all. There are four ways to play.

- **One device**: a phone, tablet or laptop that gets passed around or sits in the middle. Nobody else needs a phone, and it needs no server or signal once the page has loaded over HTTPS.
- **Just me**: one person against the computer, on Easy, Normal or Hard, with a running record. Works offline too.
- **Everyone's phone**: 2 to 12 phones join a room. The room screen shows a QR code to scan, an Invite button that opens the phone's share menu, and a 4 letter code to type.
- **Phones and a big screen**: open Nani Next on a tablet, laptop or TV and choose "Phones and a big screen". It shows a QR code, phones scan it, and then the board, scores and action are on the big screen while secrets and controls stay on the phones. A screen can also join a room that is already open.

Cloudflare Worker, one Durable Object per room, plain HTML client, no build step.

## Run locally

    npm install
    npm run dev      # reachable from phones on your Wi-Fi at the printed address
    npm test         # server rule tests, plain Node

Tilt controls, the cheer meter, keeping the screen awake and offline play need HTTPS, so on a phone they only work once deployed. Each has a fallback: buttons instead of tilt, and tapping the winner instead of the meter.

## Deploy

    npx wrangler login
    npm run deploy

To use your own domain, add this to `wrangler.jsonc` and deploy again:

    "routes": [{ "pattern": "play.yourdomain.com", "custom_domain": true }]

## Search pages, link pictures and counts

- `/imposter`, `/mafia` and `/charades` explain those games for people who search for them, and share `public/page.css`. A new one also needs a line in `sitemap.xml`, `src/games/count.js` and the test. Their buttons, such as Imposter's, open `/?play=imp` (this device) and `/?room=imp` (a phone room). Any game key works after `play=`.
- `public/og.jpg` and the `public/og-*.jpg` files are the pictures shown when a link is shared. They are drawn by `scripts/og/og.html`.
- Visits and started games are added up per day in a D1 database, with no names, codes or ids. The labels are in `src/games/count.js`. Read them with `npm run stats`.
- `public/ga.js` also tells Google Analytics (property Nani Next) about page views and started games, on naninext.neatkitapp.com only. `public/privacy.html` says what it collects, so change both together.
- The database exists already. After adding a file to `migrations/`, run `npx wrangler d1 migrations apply naninext-counts --remote`.

## One device games

| Game | Players | What happens |
| --- | --- | --- |
| Forehead Frenzy | 4+, teams | Phone on your forehead, your team yells clues. Tilt down for yes, up to skip. |
| Triple Trouble | 4+, teams | The same words three times: describe them, then one word only, then silent acting. |
| Pass the Bomb | 3+ | Answer the topic, pass the device, don't be holding it when it blows. |
| Panic Button | 2+ | Tap, swipe, hold, don't touch. Orders come faster every round. One mistake and you are out. |
| Letter Lock | 2+ | Answer the topic, lock its first letter, beat a shrinking clock. |
| Cut the Wire | 2+ | One wire is live. Eight seconds to cut a safe one. |
| Hot Seat | 2+ | 40 seconds of questions without saying yes or no. |
| Five Seconds | 2+ | Name three yellow things. Now. |
| Buzzer Battle | 2+, teams | Two giant buzzers and a question. A wrong answer gives the point away. |
| Freeze! | 2+ | Dance to the music, freeze when it stops. Last dancer wins. |
| Showdown | 3+ | Two people, one ridiculous challenge, and the loudest cheer decides. |
| Scribble | 4+, teams | Draw it with a finger while your team guesses. |
| Mafia | 5+ | Secret roles, eyes closed at night while the device narrates (or pass it round), argue and point by day. |
| Hum It | 4+, teams | Hum the song, your team shouts the title. |
| Snakes and Ladders | 2 to 8 | 64 squares, so it takes minutes. |
| Mtaa Money | 2 to 8 | Buy shops, charge rent, take over other people's. Ten rounds, richest wins. |
| Sling Puck | 2 at once | Tablet flat between two people. Fling all your discs through the gap. Winner stays on. |
| Scoreboard | 2+ | Keep score for any game, by person or by team. |
| Lucky dip | 2+ | Presents, crackers, balloons or chests: points, thefts and dares. |
| Down the Chimney | 2+ | Christmas only. Drop presents from a moving sleigh. |
| Perfect Midnight | 2 to 4 at once | New Year only. The countdown vanishes. Hit midnight. |
| Big Blow | 2+ | Birthdays only. Blow the candles out through the microphone. |
| The race | 2 to 4 at once | Everyone mashes a corner. Green is go, red drags you back. |
| The snap | 2 to 4 at once | Slap your pad when the right picture appears, not the fakes. The target changes with the occasion. |
| Imposter | 3+ | Everyone peeks at the word except one bluffer. |
| Point! | 3+ | Who is most likely to...? Three, two, one, point. |
| Secret Santa / Gift Swap | 3+ | Not at birthdays. A private name draw. The names are forgotten afterwards. |

Points carry across games. Anyone who steps out for a while taps their name: games skip them, and their points wait until they tap it again. "Finish the night" runs the podium, writes the champion down and puts everyone back to zero. If nobody finishes it, Nani Next asks about starting a new night after five hours without a game, and a phone room does it by itself after six. Players and scores stay in that browser. A game that gets interrupted is saved there too, for 12 hours, and Nani Next offers to carry on with it. In phone rooms, anyone who drops out gets the same seat and score back when they rejoin with the same name. The cheer meter only measures loudness: nothing is recorded or sent.

## Just me

| Game | Computers | What happens |
| --- | --- | --- |
| Four in a Row | 1 | Drop discs, line up four. |
| Draughts | 1 | 8 by 8. Taking is compulsory, kings move one step both ways, and 20 quiet moves each is a draw. |
| Total Recall | 1 | Ten pairs, face down. The computer only knows cards that have been turned over, and forgets some. |
| Brain Duel | 1 | Ten questions at the same time as the computer. Right is 2, right and first is 3. |
| Sling Puck, Panic Button | 1 | As on one device, against the computer. |
| The race, the snap, Snakes and Ladders, Mtaa Money, Cut the Wire | 1 to 3 | As on one device, against the computer. |
| Down the Chimney, Perfect Midnight, Big Blow | 1 (Midnight up to 3) | At their own occasions. |

Playing alone has its own players, record and saved game, so family scores and a paused family game are never touched. The computer uses only what the player can see, and the level changes nothing in Snakes and Ladders and Cut the Wire, which are all luck.

## Phone games

Best with a big screen: the brawl (needs one), Snakes and Ladders, Mtaa Money, the race, Quick Quiz, Big Fat Fib, Punchline, Doodle Chain and Scoreboard. Also: Mafia (5+), Bomb Pass, Imposter, Most Likely To, Act It Out, Pair Up, Stop the Clock, Who Wrote It, Pick a Side, Spectrum, Silent Cards and Secret Santa. How each one works is in `public/games/rules.js`, which is also what players see.

Every game awards 3, 2 and 1 points to its top three (Silent Cards and Mafia give 2 to the winning side). Reactions float across every phone, except in the silent games.

## Occasions

Christmas, New Year, Birthday and Any day change the scene, music, hats, team names, prompts, and which games there are. The race, the snap, the brawl and the lucky dip change name, art and rules text (`SKIN` in `public/games/skins.js`). Some games only appear at one occasion (`ONLY` in the same file). The app picks one from the date, and a manual choice lasts for the day. In a room, everyone sees the host's. Words live in `public/games/bank.js` (one device, and some phone games), `src/games/themed.js` and the phone game files. Each device and each room remembers what it has already asked, so nothing comes back until its list has run out. Phones that were in a room take that memory to the next one. The Christmas snow on the home screen can be swiped, piled up and thrown.

## Layout

    src/worker.js           routing, room plumbing, lobby, reconnect
    src/games/*.js          server logic, one file per phone game
    public/app.js           home screen, lobby, connection handling
    public/fx.js            occasions, faces, sound, confetti, weather
    public/games/*.js       one screen file per phone game, plus art.js and rules.js
    public/tv.js            the big screen: QR code, narrator, and its own view of each game
    public/party/solo.js    playing alone: its front page, records and four games of its own
    public/games/bots.js    how the computer thinks, with no screens in it
    public/games/boards.js  board game rules, shared by the server and one device games
    public/games/boardui.js board drawing, shared by phones, big screen and one device
    public/party/core.js    one device engine: players, teams, shelf, scores
    public/party/*.js       one device games (teams, arcade, talk) and their decks
    public/sw.js            keeps one device games working offline

To add a one device game, add an entry to `PG` (see the comment at the top of `core.js`), a picture in `art.js`, a colour in `GC` in `app.js`, and its key to `SHELVES`.

`npm run preview` builds `public/preview.html`: the real client and room logic with one phone-sized frame per player, for trying the phone games alone. `dev` and `deploy` rebuild it first.

## Known gaps

- Rooms are never cleaned up, and players are identified by an id stored in the browser. Fine for family, not for strangers.
- A room is one person per phone. If only some people have phones, use one device.
- The brawl runs on the big screen, so it pauses if that tab is hidden.
- Fonts (Lilita One and Nunito) load from Google Fonts, with a system fallback.
- Sound is synthesised in the browser. The tunes are public domain melodies.
