# login-ai

## Local verification

Use Node.js 24+ with the project's dependencies and the pinned
`public/games/ctf-kids` submodule available. Run from the checkout being tested.
For routine work skip Docker, including status and inspection commands.

```sh
npm run lint
npm test
npm run verify
npm run preview -- --host 127.0.0.1 --port 4321
```

Open http://127.0.0.1:4321/ and check the changed pages in both languages.
Use `npm run dev` for live editing. The preview serves the verified `dist/`.

On the Windows workstation install UI/UX packages globally. If the system
npm prefix is read-only, use the per-user global prefix. For example, the
trading page and its browser checks use the following packages.

```powershell
npm install --global --prefix "$env:APPDATA\npm" three@0.188.0 @types/three@0.188.0 playwright@1.61.1
```

Reuse the existing package tree. For missing application imports, link
`node_modules/three` and `node_modules/@types/three` to the corresponding
directories under `%APPDATA%\npm\node_modules` using Windows directory junctions.
Keep browser tooling outside the application. For a runtime dependency
update the manifest and run `npm install --package-lock-only --ignore-scripts`.
CI uses the lockfile in an isolated build.

## Local Docker Desktop

Use this only for an explicitly requested container update. The primary
checkout at `C:\repos\login-ai` owns `docker-compose.yml`. The Compose project,
service and container are all named `login-ai`. The image is
`login-ai-login-ai`. Nginx serves the built snapshot on host port 8081
(container port 80). There are no mounted volumes. Local edits do not
change the running snapshot.

After integration run the following from the primary checkout. The command
updates just this service. A separate stop or `compose down` is unnecessary.

```sh
docker compose up -d --no-deps --build login-ai
```

Check http://localhost:8081/ and the changed pages over HTTP. The game
demo is available at http://localhost:8081/games/ctf-kids/.

The [trading software service](docs/frontend/trading-software.md) shows
the commercial offer. AI Finance owns the implementation.
