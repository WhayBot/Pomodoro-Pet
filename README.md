# PomoPet

A Pomodoro timer with a pet chicken. Finish focus sessions to earn XP and coins, feed your pet, and watch it evolve.

## Run
Open `index.html` in a modern browser. No install or build step. Progress is saved in the browser (localStorage).

## Controls
- **Start / Stop:** run or cancel a session. Cancelling lowers mood.
- **Tap the timer:** switch Focus (25 min), Break (5 min), Demo (10 sec).
- **Swipe or arrow keys:** Streak, Home, Stats.
- **Bottom icons:** Shop, Tasks, Settings. Tap the active one to go home.
- **Top right number:** hunger (100 = full). Tap it to buy food.

## Rules
- A focus or demo session gives 10 XP and 10 coins, and lowers hunger by 10.
- Pet stages: Egg (0 XP), Baby (30), Chick (90), King Chicken (210).
- Streak fire evolves at 7, 14, 28, 56 and 112 days.
- 6 daily tasks reward coins.

| Shop item | Effect | Coins |
|---|---|---|
| Corn Feed | +25 hunger | 10 |
| Premium Feed | +60 hunger | 22 |
| Graduation Cap / Sunglasses / Red Scarf | Cosmetic | 30 / 25 / 20 |
| 2x XP, 2x Coins | 1 hour | 40 each |
| 2x Both | 30 minutes | 50 |

## Files
- `app.js`: screens, timer, actions
- `shop.js`, `quest.js`, `tasks.js`: items, tasks and badges, session history
- `storage.js`, `audio.js`: save data, sounds
- `style.css`: 1080×1920 layout, scaled to fit the screen
- `assets/`: images and fonts

## Credits and AI Disclosure
- The fire sprites and the booster/food icons carry C2PA metadata (in the original files) marking them as AI-generated with OpenAI tools.
- Other artwork: Canva (www.canva.com).
- Fonts: Plus Jakarta Sans, Passion One, Passero One, Quantico.
- Bug reports: meiswhybot@gmail.com

## Known limitation
Demo mode is open to everyone, so XP and coins can be farmed. 