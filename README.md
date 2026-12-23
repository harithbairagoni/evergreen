# Evergreen

An original 3D Christmas wish exchange. Create a personal tree, share its public invitation, and collect wrapped gifts from friends. The server reveals gift messages to the owner at midnight UTC on December 25.

## Run locally

Requires Node.js 24 or later (includes SQLite).

```sh
npm ci
npm run build
npm start
```

Open [http://127.0.0.1:4173](http://127.0.0.1:4173). Use **Create my tree** to create your own tree or **Explore a demo** to try the gift designer.

For development, run `npm run server` and `npm run dev` in separate terminals, then open the Vite URL. The development server proxies `/api` to port 4173.

## How it works

- Choose one of three tree styles. The tree and gifts are rendered with procedural Three.js geometry and generated textures.
- Friends choose a shape, paper pattern, wrapping color and ribbon, and write a message up to 400 characters. The scene shows up to 36 presents, and the owner receives every saved wish.
- Share the public invitation link with friends and keep the private owner link. The private link restores owner access on another device when the application is hosted at the same address.
- A gentle original bell-and-chord arrangement plays when the sound toggle is enabled. Pause the scene or use the rotation buttons at any time.
- The SQLite database is created in `data/evergreen.sqlite`. Set `EVERGREEN_DB` to a persistent path when configuring the service.

The server binds to loopback by default. `HOST` and `PORT` configure its address and port. Sharing a link outside the local machine requires a reachable deployment with persistent storage.

## Verify

```sh
npm test
npm run build
```

The tests exercise the real request handler and SQLite store, including persistence, input validation, public gift metadata, owner authorization, oversized submissions, and the Christmas unlock boundary. The service uses a server-controlled clock.
