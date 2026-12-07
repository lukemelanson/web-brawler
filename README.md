# Web Brawler

A browser-based stick figure saber fight for 2–4 players. One laptop hosts one arena. Practice alone, then start a fresh duel when a second player joins. Additional players enter the current game. Four hits or a fall eliminate a fighter. The last survivor scores a point. Rounds restart after two seconds.

## Host on a Mac

Install Node.js 22 or newer. In Terminal, run these commands once.

    git clone https://github.com/lukemelanson/web-brawler.git
    cd web-brawler
    npm install

Start each session from the project folder with `npm start`. Keep the laptop awake and the terminal open.

- **Same Wi-Fi** — Open the LAN URL printed in Terminal and click Copy invite link. Choose your Wi-Fi address if several appear. Localhost works only on the host.
- **Across the internet** — With Homebrew installed, run `brew install cloudflared` once. In a second terminal in the project folder run `npm run share`. Open the temporary HTTPS trycloudflare.com address it prints and share that link. Everyone should use the same link. Anyone with it can join. Close the tunnel with Control-C when finished. This shortcut assumes port 3000.
- **Solo test** — Open http://localhost:3000 in two windows. Click into each to control that player. Close extra tabs to release their slots.

## Controls

Move with A/D or left/right arrows. Jump with Space, W or up. Strike with J or F. Face a rival before swinging. Jump through platforms from below. Keyboard required.

## Development

The Node server owns physics, hits and scoring. Clients send input over WebSockets and render snapshots on Canvas. Add a move in the moves table in arena.js, map a key in game.js and customize its animation. Active frames and cooldowns use 60 ticks per second.

Run `npm test` for simulation tests. With a fresh server running and no other players connected, run `node smoke.js` for a two-client network check.
