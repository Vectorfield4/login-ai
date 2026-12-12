# Login AI sitemap crawler QA

This check sends the built sitemap URLs through Search Machine's bounded same-host crawler, then compares discovered pages and crawl errors with the sitemap. It produces JSON on stdout by default and exits with code `2` when sitemap URLs are missing or have crawl errors. Other setup or CLI failures exit with code `1`.

## Prerequisites

- Build the site so `dist/sitemap-0.xml` exists.
- Run a Search Machine service reachable by `crawler-cli` (`CRAWLER_ENDPOINT`, default `http://127.0.0.1:50051`).
- Obtain the crawler project token from the protected project secret store. Supply it as `CRAWLER_CLIENT_TOKEN` or `CRAWLER_PROJECT_TOKEN`; do not commit it or put it in a report.
- Build Search Machine's `crawler-cli` and put it on `PATH`, or set `CRAWLER_CLI` to its executable path.

## Run

```powershell
npm run build
npm.cmd run crawler:qa -- --human
```

JSON output is the default and is suitable for archiving as a CI artifact. Override the inputs when needed:

```powershell
npm.cmd run crawler:qa -- --sitemap dist/sitemap-0.xml --base-url https://loginai.ru/ --max-pages 500 --max-depth 6 --timeout-seconds 960
```

In Windows PowerShell, use `npm.cmd` for commands with flags so the `npm.ps1` wrapper does not consume them. Other shells can use `npm`.

The crawl is capped at 500 pages, depth 6, and 16 minutes by default. Page limit can be set from 1 to 500; depth from 0 to 12. The client timeout leaves one minute beyond Search Machine's default 15-minute job ceiling for the service to close cleanly. `--base-url` must be an origin. Same-host scope is always used. The stream cursor is persisted under `.cache/crawler-qa/<job-id>.cursor` (gitignored), so an interrupted run can resume:

```powershell
npm.cmd run crawler:qa -- --job-id <job-id>
```

Pass `--cursor-file <path>` on both the initial run and resume if using a custom cursor location. A failed or timed-out stream keeps the job and cursor; resume it or cancel explicitly with `crawler-cli crawl cancel <job-id>` using the same protected project token.

`--help` prints usage without checking credentials or contacting the service. Current unit coverage checks sitemap parsing and the locale-aware discovered/error/missing report. A live run still requires the protected token and reachable Search Machine service.
