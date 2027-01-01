# Hangover Ride

Ride real city streets of South-East Asia in the browser, on a bicycle. This copy holds 17 maps: Manila, BGC with Makati, Quezon City, Baguio, Cebu, Davao, Bangkok, Chiang Mai, Phuket, two parts of Singapore, Kuala Lumpur, Jakarta, Phnom Penh, Vientiane, Yangon and Dili. A map is one folder in `site/map`; the menu shows the ones that are there. Each city has a long grand tour and shorter loops, and there are twelve kinds of Hangover bicycle, each in its own colours. Streets and buildings follow OpenStreetMap; where it has no houses, believable ones are filled in.

## Start it

You need Node.js 20 or newer.

```
npm install
npm start
```

Open http://localhost:8771. This one program serves the page, the accounts and the websocket multiplayer.

## Settings (environment variables)

| Name | Default | What it does |
| --- | --- | --- |
| `PORT` | 8771 | port to listen on |
| `HOST` | 127.0.0.1 | set to `0.0.0.0` on a server so others can join |
| `DATA` | server/data | where accounts and rides are kept; back this folder up |
| `MAX` | 1000 | most riders at once |
| `PER_IP` | 20 | most connections from one address |
| `BRICK_URL`, `BRICK_KEY` | empty | sign-in with an emailed code, Apple or Google through brick.run; without them riders are guests |

GitHub Pages cannot run this, because it cannot run the server. Use a host that runs Node.js and gives you https: Bluetooth trainers and ANT+ sticks only work on an https page (or localhost), in Chrome or Edge.

`npm run bots` adds test riders. The code of the page is one packed file, `dist/main.js`.

## Credits

Map data © OpenStreetMap contributors (ODbL). Makers of the models, textures, people and sounds are listed under "All credits" on the opening screen. The ride screen layout is inspired by Ernest Vider's Zwift redesign on Dribbble.
