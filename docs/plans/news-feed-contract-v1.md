# Homepage news feed contract v1

This document defines the Login AI build-time consumer contract for the three
homepage news columns. It records no provider credentials and uses only
repository-relative artifact paths.

## Normalized record

Each item has `source`, stable `id`, `lang` (`ru` or `en`), `title`, plain-text
`excerpt`, ISO `publishedAt`, absolute HTTP(S) `canonicalUrl`, optional absolute
HTTP(S) `image`, and `provenance`. The consumer accepts only published records
whose date is not in the future. Duplicate `(source, id)` records collapse to
one; the requested language wins when present. Remaining items sort by date
descending and ID ascending, with a maximum of three per source.

`provenance` identifies the path that supplied the record:

- `login-ai-content`: a published Login AI article whose explicit tags match
  `LOGIN_AI_TOPIC_TAGS` in `src/features/home-news/model/newsFeed.ts`.
- `hellorobot-live` or `hellorobot-snapshot`: an item from the HELL-15 v1 feed.
- `ai-finance-bundle`: an article marked `source: ai-finance` in the validated
  AF-91 bundle.

## Hellorobot feed artifact

The provider writes `content/feeds/hellorobot.json` with this envelope:

```json
{
  "version": 1,
  "source": "hellorobot",
  "generatedAt": "2026-12-09T00:00:00.000Z",
  "items": [
    {
      "source": "hellorobot",
      "id": "stable-provider-id",
      "lang": "ru",
      "title": "Published article title",
      "excerpt": "Plain text summary.",
      "publishedAt": "2026-12-08T10:00:00.000Z",
      "canonicalUrl": "https://hello-robot.ru/example/",
      "provenance": "hellorobot-live"
    }
  ]
}
```

The validated last-known-good copy is `content/feeds/hellorobot.snapshot.json`;
its records use `provenance: hellorobot-snapshot`. If the primary file is
missing or invalid, the consumer reads the snapshot. Snapshot-backed content is
visibly labelled as potentially outdated, and its original publication date is
retained. A valid primary feed older than seven days from `generatedAt` receives
the same warning; this prevents an old checked-in artifact from looking fresh.
If neither artifact validates, the Hellorobot column shows a localized empty
state.

## AI Finance archive

AF-91 must export only manifest-approved published articles. Login AI imports
the archive before `astro build`, placing locale files in `articles/` with
flat `af-<slug>.<lang>.md` names, source images in the existing article asset
location, and frontmatter `source: ai-finance`. The article's local Login AI
route is `/ru/news/af-<slug>/` or `/en/news/af-<slug>/`; its canonical URL in
the manifest is that same public route. AF-origin records are excluded from
the Login AI tag-mapped column.

The portable v1 archive is a `.tar.gz` with this root layout:

```text
manifest.json
articles/af-<slug>.ru.md
articles/af-<slug>.en.md
assets/images/articles/<image-file>
```

`manifest.json` has `version: 1`, `source: "ai-finance"`, an ISO `generatedAt`,
and an `items` array. The array contains only entries approved for publication.
Each item has a stable `id`, `slug` beginning `af-`, `lang`, `title`, plain-text
`excerpt`, ISO `publishedAt`, the local `canonicalUrl`, `articlePath`,
`articleSha256`, and an `assets` array of `{ path, sha256 }`. Article and asset
paths are relative to the archive root and may not contain `..`, absolute
paths, or symlinks. Each Markdown file has matching `source: ai-finance`,
`draft: false`, `publishedAt`, and local canonical URL frontmatter. SHA-256
digests use lowercase hexadecimal. RU and EN are separate entries and either
locale may be absent.

The archive transport and its acquisition URL remain an AF-91 integration
detail. CI must unpack the published archive before the Login AI build; builds
must not depend on sibling checkouts, symlinks, or machine-specific paths.

## Integration order

1. HELL-15 publishes and validates the version 1 feed artifact and fixture.
2. AF-90 produces the versioned article bundle and manifest; AF-91 publishes a
   portable archive and documents how consumers acquire it.
3. Login AI imports the archive and feed artifacts at build time, then builds
   localized pages and the three homepage columns.
4. LA-27 verifies both providers, failure fallback, route integrity, keyboard
   access, and mobile/desktop rendering against real provider artifacts.
