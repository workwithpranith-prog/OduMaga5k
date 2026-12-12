# Odu Maga

Blocky 3D runs around Bengaluru, built with Claude. Pick a route after the intro screen:

| Route | Distance | What's on it | Finish treat |
|---|---|---|---|
| **Cubbon Park** | 5K | Kanteerava Stadium, UB City, MG Road, Vidhana Soudha, Cubbon Park. Flat. Autos, cows, Cubbon dogs. | Masala dosa + filter coffee |
| **Ulsoor Lake** | 3K | One lap round the lake on the footpath and the road: MEG & Centre (the Sappers) with its WWII tank and war memorial, army kayaks, the Kempegowda watch tower, the boat club, Kensington Road and the Gurudwara. Footpath steps, food carts, morning walkers. | Honey cake + masala chai |
| **NICE Road** | 10K | 5 km out along the expressway, U-turn, 5 km back. Toll plaza, a flyover, open country, no shade. Slower runners and cones. | Tender coconut + banana |

Ulsoor Lake and NICE Road follow real GPS tracks and elevation from Strava runs. Hills change the maths: going up costs speed and drains energy faster, coming down gives a little speed back, and the HUD shows the live grade and an elevation profile.

## How to play

- **Tap** fast to run fast. Slow taps, slow pace.
- **Swipe** left or right to change lanes. Dodge autos and cows on the city roads and the street dogs inside Cubbon Park.
- **Fuel up:** water bottles refill your energy; carb gels refill it and give you a short boost.
- **Pause** with the ❚❚ button next to Sound (it also pauses by itself if you leave the app mid-run). From there, Resume or Quit.
- **Finish** under the arch, then post your name and time to that route's leaderboard.
- **Share** your run: a challenge link (WhatsApp, copy link, or your phone's share sheet) and a story-sized image for Instagram. Friends who open the link land on your route with your time to beat.

On a laptop: space bar to run, arrow keys to change lanes, Esc or P to pause.

## How it's built

- No build step: `index.html` loads `css/fonts.css`, `css/style.css` and the scripts in `js/`, in order (all `defer`, so the browser downloads them at once and runs them in order). Open `index.html` in a browser to play.
- 3D: [three.js](https://threejs.org/) r128, served from this site (`vendor/three.min.js`, the same file as cdnjs's).
- Fonts: Bungee, Pixelify Sans, Atkinson Hyperlegible and JetBrains Mono, served from this site (`fonts/`, SIL Open Font License).
- Link preview: `og.jpg` (1200×630), shown when the link is shared on WhatsApp, Instagram and the like.
- Music and sound effects: an original chiptune for each route, generated live with the Web Audio API.
- Leaderboard: a [Supabase](https://supabase.com/) table (`scores`: name, time, pace, route, posted at). Anyone can read scores; nobody can edit or delete them through the site. A time can only be posted through the database function `submit_score`, which takes the time from that run's own play stats and checks the run really happened (see Security below).
- Play stats: a `run_events` table. The game sends anonymous events (opened, started, each km, finished, quit, posted a time) with a random player code kept on the phone, the link tag (`?ref=`), device type, system, browser, language, time zone and stumble count. No names, no location. Anyone can add events; nobody can read them through the site.
- Control centre: `admin.html` (not linked from the game). It asks the database function `admin_dashboard` for totals, and the function only answers with the right password. Set up by `supabase/control_centre.sql`, which also shows how to change the password. Its Leaderboard entries panel lists the latest 50 times with a Hide / Show switch, for rude names or fake times.
- Database changes live in `supabase/`, oldest first: `baseline.sql` (the tables as first set up), `add_route_column.sql`, `control_centre.sql`, `security_scores.sql`, `security_lock_inserts.sql`, `remove_spam_limits.sql`. Every change to the live database gets a file here.

### Security

- **Times are checked, not trusted.** The game sends only which run it was and the name. The database takes the time from the run's own finish stats and accepts it only if the run has a start and a finish on the same route, every km logged, the full distance, a believable number of taps, and enough real time between start and finish (the game clock runs 15x real time, 20x on NICE Road). One post per run.
- **Sensible limits on every score:** nothing faster than about 2:20/km (the game's top speed), and the pace must match the time.
- Visitors can't choose a row's id or timestamp. (There are no spam limits: they were removed on purpose, see `supabase/remove_spam_limits.sql`.)
- **Control centre lock:** 10 wrong passwords in 15 minutes locks it for the rest of those 15 minutes. Use a long passphrase.
- **Page hardening:** a Content-Security-Policy on both pages (code, styles and fonts only from the site itself, data only to this Supabase project). Nothing is loaded from other sites.
- The Supabase key in the code is the public (publishable) one. It only allows what the rules above allow.
- Hosting: [GitHub Pages](https://pages.github.com/), deployed from the `main` branch of this repo. Every merge to `main` goes live in about a minute.

### Where things live

| Path | What's in it |
|---|---|
| `index.html` | The screens (start, route picker, HUD, finish, leaderboard) and the list of scripts, in load order |
| `css/style.css` | All styling |
| `js/core.js` | Shared constants and small helpers |
| `js/leaderboard.js` | Supabase leaderboards and anonymous run stats |
| `js/data/strava-routes.js` | GPS tracks and elevation from the Strava runs |
| `js/data/ground.js` | Saved ground heights for the hilly routes (NICE Road, Ulsoor Lake), so phones don't work them out on every load. Made by `npm run bake` |
| `js/engine/` | Three.js scene and textures (`scene.js`), the route path, elevation, ground and roads (`world.js`), landmark and scenery helpers (`scenery.js`) |
| `js/routes/` | One file per route (`cubbon.js`, `ulsoor.js`, `nice.js`) and `courses.js`, which describes every route: distance, treat, hazards, pickups |
| `js/models.js` | The runner, traffic, hazards and finish-line treats |
| `js/race.js` | Race state, input, physics and the camera |
| `js/hud.js`, `js/screens.js`, `js/share.js` | The heads-up display and mini-map, the screens and flow, sharing |
| `js/audio.js`, `js/treats.js` | Music and sound effects; the 2D treat drawings |
| `js/main.js` | The game loop and start-up |
| `admin.html`, `js/admin.js`, `css/admin.css` | The control centre: play stats with route and period filters |

The scripts are plain (not modules) and share one global scope, so the order in `index.html` matters.

### Checks

Install once with `npm install`, then:

- `npm run format`: tidy the formatting (Prettier)
- `npm run lint`: catch typos and names that are defined nowhere, across all the scripts
- `npm run bake`: save the hilly routes' ground heights again. Run it after changing a route's path, hills or ground. If you forget, the game notices the saved heights no longer fit and works them out on the phone (slower), and a test fails
- `npm test`: play every route in a headless browser, plus a full Ulsoor run that checks the finish screen, the share text and the music, and the control centre with made-up numbers (`npx playwright install chromium` the first time)

GitHub runs all three on every pull request (`.github/workflows/check.yml`).

Made by [@yourrunningbro](https://www.instagram.com/yourrunningbro/).
