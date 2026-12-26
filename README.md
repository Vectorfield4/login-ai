# login-ai

## Local Docker Desktop

On Windows, double-click `build-docker.bat` (or run it from `cmd`) to build
and start the currently checked-out branch. The image is tagged with the
branch name (`login-ai:<branch>`).

Or build and start the static site manually with:

```sh
docker compose up --build -d
```

Open http://localhost:8081. The game demo is available at
http://localhost:8081/games/ctf-kids/. Stop the containers with
`docker compose down`.
