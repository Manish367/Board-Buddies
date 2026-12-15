# Board Buddies

Board Buddies is a small, browser-based collection of classic board games. Play
Ludo or Snakes & Ladders against computer players or pass one device between
friends. The interface adapts to phones, tablets, and desktop screens.

## Contents

- [Features](#features)
- [Play the game](#play-the-game)
- [Game rules](#game-rules)
  - [Ludo](#ludo)
  - [Snakes & Ladders](#snakes-and-ladders)
- [Settings and saved data](#settings-and-saved-data)
- [Project files](#project-files)
- [Run locally](#run-locally)
- [Accessibility and motion](#accessibility-and-motion)
- [Development and troubleshooting](#development-and-troubleshooting)

## Features

- **Ludo:** Play with 2–4 people, using human or computer-controlled players.
- **Snakes & Ladders:** Play with 1–4 people, using human or computer-controlled
  players.
- **Computer opponents:** Choose Easy, Medium, or Hard in the setup screen.
  Difficulty affects computer move selection in Ludo. Snakes & Ladders moves are
  determined by dice and the board, so its computer difficulty setting does not
  change how pieces move.
- **Custom players:** Set a player name and cycle through the available avatars.
- **Board options:** In Snakes & Ladders, choose whether players need an exact
  roll to finish and whether rolling a six grants another turn.
- **Responsive layout:** Board and dice controls are arranged to remain visible
  without page scrolling during play on common phone, tablet, and desktop
  viewports.
- **Game effects:** Dice rolls, token movement, snakes, ladders, and wins have
  animations and sound effects, including a short musical dice-roll tune.
- **Themes and sound:** Choose Sunrise, Ocean, or Berry colors and toggle
  synthesized sound effects. The page also responds to the operating system's
  dark appearance preference.
- **Saved progress and stats:** The current game, preferences, and game results
  are stored in the browser.
- **No external assets or runtime packages:** The game is implemented with
  HTML, CSS, and JavaScript and can be run locally.

## Play the game

1. Open the home screen and choose **Ludo** or **Snakes & Ladders**.
2. Select the number of players.
3. For each player:
   - Enter a name of up to 14 characters, or keep the suggested name.
   - Tap the avatar to cycle through the fox, panda, tiger, frog, unicorn, and
     octopus characters.
   - Choose **Human** or **Computer**.
4. Choose a computer level. For Snakes & Ladders, set the board options too.
5. Select **Start game**.
6. On a human turn, tap the active player's die. In Ludo, tap a highlighted
   token when more than one legal token can move.

The initial setup defaults to the first player as Human, the remaining players
as Computer, and the computer level as Medium.

Human players take turns on the same device. The Home button returns to the home
screen. The sound button toggles sound effects, and the pause button pauses or
resumes the game's timed turn steps and piece movement.

At the end of a game, the winner and final rankings are shown. Choose **Play
again** to start another round with the same players, or **Back to home** to
return to the main screen.

## Game rules

### Ludo

- Ludo supports 2–4 players.
- Each player controls four tokens. Tokens begin in their colored base.
- Roll a six to bring a token out of base and onto the track.
- Move a token forward by the number shown on the die. A token must reach its
  home position exactly; a move beyond home is not legal.
- Land on one or more opponents' tokens on a non-safe square to capture them
  and send them back to their bases.
- Safe squares are marked with stars and cannot be used to capture a token.
- Rolling a six grants another turn. Capturing an opponent or bringing a token
  home also grants another turn.
- Three sixes in a row for the same turn result in a lost turn.
- Bringing all four tokens home earns a player's finishing position. Finished
  players leave the turn rotation, and play continues until only one player
  remains; that player takes the last position. Final rankings follow finish
  order.

### Snakes and Ladders

- Snakes & Ladders supports 1–4 players.
- Players move from square 1 toward square 100. Numbered rows alternate
  direction across the board.
- Land at the bottom of a ladder to climb to its higher square. Land on a snake
  to slide down to its lower square.
- With **Exact roll to finish** enabled (the default), a player must land
  exactly on square 100. With it disabled, a roll that would pass 100 moves the
  player to 100 instead.
- With **Roll again on 6** enabled (the default), rolling a six grants another
  turn.
- Reaching square 100 earns a player's finishing position. Finished players
  leave the turn rotation, and play continues until only one player remains;
  that player takes the last position. Final rankings follow finish order. In a
  one-player game, reaching 100 ends the game.

The board connections are:

| Ladders | Snakes |
| --- | --- |
| 4 → 25 | 22 → 3 |
| 9 → 29 | 35 → 15 |
| 13 → 46 | 36 → 6 |
| 33 → 52 | 48 → 10 |
| 42 → 63 | 60 → 38 |
| 50 → 69 | 66 → 45 |
| 67 → 86 | 76 → 58 |
| 72 → 91 | 89 → 68 |
| 83 → 98 | 94 → 55 |
|  | 97 → 78 |

## Settings and saved data

Board Buddies uses the browser's local storage. Data stays in the browser
profile on the device where it was created; it is not synchronized between
devices.

The game stores:

- **Current game (`bb_save`):** Used to offer **Continue game** on the home
  screen. Progress is saved after turns.
- **Results (`bb_stats`):** Games played and games won by a human player, tracked
  separately for Ludo and Snakes & Ladders.
- **Preferences (`bb_opt`):** The selected theme and sound setting.

Clearing the browser's site data or local storage removes this saved information.

## Project files

Keep all three application files in the same folder:

- [`index.html`](./index.html) — HTML entry point and links to
  the stylesheet and game script.
- [`styles.css`](./styles.css) — Themes, board styling, responsive layouts,
  animations, and reduced-motion behavior.
- [`game.js`](./game.js) — Game setup, board rendering, turn logic, computer
  moves, sound effects, and local data storage.

## Run locally

Use a modern browser with JavaScript enabled. The game uses browser local
storage for saved games and preferences.

### Open the HTML file

Open `index.html` in a modern web browser. Keep `styles.css` and
`game.js` beside it so the page can load its styles and game logic.

### Optional local web server

If you prefer to serve the files over localhost, open PowerShell in the project
folder and run:

```powershell
py -m http.server 8000
```

Then open <http://localhost:8000/>. Stop the server with
**Ctrl+C** in PowerShell.

There is no build step or package installation required.

## Accessibility and motion

- Buttons and inputs have visible keyboard focus styles.
- Game status messages use a live status region.
- Game controls include accessible labels.
- Animations are disabled when the device requests reduced motion.

## Development and troubleshooting

- If the page opens without styling or the game does not start, confirm the
  three project files are in the same folder and reload the page.
- If saved games or preferences do not appear, use the same browser profile and
  avoid clearing that browser's local storage.
- If sound is unavailable, check the device's sound settings and the in-game
  sound toggle. Browser audio may also require a user interaction before it
  starts.
- To make a change, edit the relevant file and reload the page. Game rules and
  board connections are defined in `game.js`; layout and visual styling are in
  `styles.css`.
