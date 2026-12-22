# No Manners

A loud arcade team shooter that runs in the browser. Best on a phone, held sideways.

Play: https://deen-codes.github.io/no-manners/

- Eight characters, five guns, ten maps picked at random, six modes
- Play against bots, or start a party and send the link to up to seven mates
- Built with three.js. No build step and no game server: open `index.html` through any web server

| File | What it does |
| --- | --- |
| `index.html` | Screens and layout |
| `art.js` | Characters, guns and hats, all built from code |
| `maps.js` | Map base class and maps 1 to 3 |
| `kit.js` | Buildings, doors, bridges and multi-floor route-finding |
| `maps2.js` | Maps 4 to 10 |
| `sound.js` | Sound effects and music, generated live |
| `net.js` | Phone-to-phone online play over WebRTC |
| `game.js` | Match rules, physics, bots, controls and menus |

Copyright 2026. All rights reserved. The code is public to host the game, not free to reuse.
