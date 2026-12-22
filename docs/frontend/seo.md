# SEO Requirements (Login AI)

This document outlines the Search Engine Optimization (SEO) requirements for the Login AI project.

## 1. Meta Tags & Head Template (`BaseLayout.astro`)

Every page must render the following elements in `<head>` via `BaseLayout`:
- Unique document title (`<title>`) formatted as `<PageTitle> | Login AI` (`formatDocTitle`).
- Meta description (`<meta name="description" content="..." />`) in the corresponding page language.
- Canonical URL (`<link rel="canonical" href="..." />`) based on `https://loginai.ru` and a trailing slash (`trailingSlash: "always"`). Russian pages use the unprefixed route; `/ru/` is an alias for `/` and is excluded from the sitemap. Error pages are `noindex` and have no canonical.
- Alternative language versions with `hreflang` only when equivalent pages are
  actually published in those languages. For a matched pair, emit `ru`, `en`
  and `x-default`; `x-default` points at the Russian page when available, or
  the only published language.
- Pass `alternates` whenever the other-language route is not guaranteed. A
  Russian-only page must not advertise an unrelated English hub as its
  translation. A language-switch link to that hub is ordinary navigation and
  does not create an `hreflang` relationship. News already follows this rule:
  an absent `.en.md` means there is no English alternate to advertise.

## 2. Open Graph & Social Sharing (OG / Twitter Cards)

To ensure proper rendering when sharing links across messengers and social platforms, each page must include:
- `og:title` (matches `<title>`).
- `og:description` (matches meta description).
- `og:url` (matches canonical URL).
- `og:type` (`article` for news and case detail pages; `website` for home pages,
  hubs, service pages and solution pages).
- `og:locale` (`ru_RU` or `en_US`).
- `twitter:card` (`summary_large_image`).

## 3. Schema.org Structured Data (JSON-LD)

Structured data is injected **in the `<head>`** via `application/ld+json` script
tags and **mirrored in the `<body>`** as microdata (section 3.2). The vocabulary
lives in `src/shared/data/schema.ts` (`SCHEMA_TYPE`, `schemaIri`,
`MicrodataAttributes`); `resolveSchemaOrg` in `src/shared/data/seo.ts` builds the
whole graph and cross-links it with `@id` (`#organization`, `#website`,
`#webpage`, `#service`, `#article`, `#faq`, `#process`, …).

- **Every page**: `Organization` (`@id`, logo, email, `contactPoint`) + `WebSite`
  (`publisher`) + a page node whose type comes from `resolvePageSchemaType`:
  `WebPage`, or `CollectionPage` for section indexes, `AboutPage` for
  `/investors` and `/team`, `ContactPage` for `/contacts`. The page node carries
  `isPartOf`, `inLanguage`, `primaryImageOfPage` and `breadcrumb`.
- **Services (`/services/[slug]`)**: `Service` (`provider`) and a minimum-price
  `Offer` when the fixture has a price, plus `FAQPage` from `faqItems` and
  `HowTo` from `processSteps`.
- **Solutions (`/solutions/[slug]`)**: `Service` (`provider`) plus individual
  `Offer` / `PriceSpecification` entries for published package prices, `FAQPage`,
  `HowTo` and `VideoObject` per showcase item that has a `videoUrl`.
- **Cases (`/cases/[slug]`)**: `CreativeWork` (`creator`, `about`).
- **Articles (`/news/[slug]`)**: `BlogPosting` (`author` as `Person` when
  frontmatter has one, else the `Organization`), `mainEntityOfPage`, dates,
  `articleSection` and `keywords`. The page passes `article`, not a raw schema.
- **Section indexes**: `ItemList` (`itemListElement` + `ListItem`) built from the
  fixtures; the news index passes its cards through `schemaOptions.listItems`.
- **Nested pages**: `BreadcrumbList`, built from the same helper as the visible
  trail, and omitted on home and 404 where the helper returns nothing.

## 3.1 Body Microdata

The body must carry the same vocabulary as attributes, not only the head
scripts: crawlers and AI answer engines that read the DOM find the entities in
place. Every shared atom and molecule accepts `MicrodataAttributes`
(`itemProp`, `itemScope`, `itemType`, `itemID`, `itemRef`) and spreads them onto
its root element, so a block marks up the real element instead of wrapping it.

| Body surface | Markup |
|---|---|
| `Breadcrumbs` | `BreadcrumbList` → `ListItem` (`position`, `item`, `name`) |
| `PageHero`, entity heroes | `itemProp="name"` / `"description"` inside the page or entity scope |
| Service / solution / case / news cards | `ListItem` (`position` + `item`) inside an `ItemList` grid or list; the entity (`Service`, `CreativeWork`, `BlogPosting`) is the `item` |
| `FaqBlock` | `FAQPage` → `Question` → `Answer` |
| `MechanismSection` | `HowTo` → `HowToStep` |
| `StatTile`, `CountersBlock`, `BarsBlock` | `PropertyValue` |
| `BlockQuote` | `Quotation` |
| `FeatureCard`, `TileCard`, `ScopeRow`, `FitRow`, `TradeoffRow` | `ListItem` (`position` + `item` → `Thing`) inside an `ItemList` |
| `AppBarNav` | `SiteNavigationElement` |
| Widgets (`*EcosystemSection`, `HomeSolutions`, `HomeNews`, `NewsSection`) | `ItemList` around the relation cards and rows |

Every `ItemList` entry is a `ListItem` that carries its own `position`: the card
or row root is the `ListItem`, `ListItemPosition` renders the ordinal as an
invisible `meta`, and the entity sits in the nested `item` scope (`ListItemScope`
in `src/shared/ui/atoms/ListItemScope.tsx`). `resolveSchemaOrg` and the body
markup share `SCHEMA_TYPE`, so the head JSON-LD and the body microdata stay in
step.

## 3.2 Files

- Vocabulary and helpers: `src/shared/data/schema.ts`.
- Graph builder and page-type resolver: `src/shared/data/seo.ts`
  (`resolveSchemaOrg`, `resolvePageSchemaType`, `ArticleSchemaInput`,
  `SchemaOrgOptions`).
- Regression tests: `test/schema.test.ts`.

## 4. Metadata Source & Routing

- The single source of truth for route metadata is `src/shared/data/seo.ts` (`getRouteMeta`, `resolvePageMeta`, `resolveSchemaOrg`, `formatDocTitle`, `BRAND`). Do not add a second resolver.
- Metadata translation happens at build time (SSG) via `createT` using the multilingual dictionaries (`astroDicts`).
- `BaseLayout` truncates descriptions to fit: 155 characters for `meta description`, 125 for `og:description`.
- Detail pages (services, solutions, cases) resolve metadata dynamically from the domain data: `getServiceBySlug()` from `@/entities/service`, `getSolutionBySlug()` from `@/entities/solution`, `getCaseBySlug()` from `@/entities/case`.

### Russian-only SMB and service routes

The current `/services/[slug]` and `/solutions/[slug]` routes are bilingual
catalog routes. Keep them intact when adding the Russian-only page types below;
do not silently rename existing URLs.

- A non-service hub uses a short, readable transliterated slug at the root,
  such as `/avtomatizatsiya-dokumentooborota/`.
- A vertical SMB page uses a root-level `dlya-` slug, such as
  `/dlya-barbershopa/` or `/dlya-kliniki/`.
- A new standalone Russian service uses `/uslugi/<translit-slug>/`.
- These Russian-only routes do not add `/ru/` or `/services/`. Add a route
  explicitly to the route metadata resolver, canonical handling and sitemap;
  do not generate a dummy English route to fill the locale pair.
- Map the language switch to the nearest English hub with an explicit
  destination. Keep the Russian page's canonical on its own URL and omit an
  English `hreflang` alternate unless a true equivalent translation exists.

These are requirements for new page types. A route implementation must include
the corresponding build and `verify:dist` coverage in its own task.

## 5. Indexing & Sitemaps

- **robots.txt**: written into `dist/robots.txt` by the local `robotsIntegration` in `astro.config.ts` at build time. It allows all bots (`User-agent: *`, `Allow: /`) and points at `sitemap-index.xml`.
- **Sitemap**: generated by `@astrojs/sitemap` (`dist/sitemap-index.xml`, `dist/sitemap-0.xml`), covering each published route in the language that actually exists. It excludes `/ru/` and localized 404 routes; `npm run verify:dist` reads it as the source of truth and walks every URL. A Russian-only page appears once; do not create an English placeholder solely to produce a language pair.

## 6. Content & Structure Quality

- Exactly one `H1` per page.
- Hierarchical headings (`<h2>`, `<h3>`); GSAP animates headings word by word via `app/scripts/revealHeadings.ts`.
- No duplicate or doorway content: use canonical URLs plus Astro's locale
  routing (`prefixDefaultLocale: false` for `ru`, `/en/` for English). Similar
  pages must not target the same intent with only a substituted niche name.

## 6.1 Russian niche pages for Yandex

Create a separate SMB page only when it answers a distinct search intent and
Login AI has a real, distinct offer for that niche. A reusable layout is fine;
changing only the business name in a generic copy template is not. Each page
needs niche-specific facts about the workflow, integrations or constraints,
plus evidence for every factual or compliance claim. If the page cannot add
that value, place the information in the relevant hub or do not publish a
separate URL.

For each page, record before implementation:

- the primary intent and query cluster owned by the URL;
- what the niche-specific offer does and where its limits are;
- the source and status of facts (business evidence, observed search results,
  Yandex data, competitor claims or an unverified hypothesis);
- the final text and acceptance criteria for every planned block, with its
  evidence source, component/layout, owner and dependencies;
- canonical, sitemap inclusion, internal links, locale-switch destination,
  and the exact `hreflang` relationship, if any;
- final mobile layout and visual assets, including a static fallback for
  optional 3D content.

Use Wordstat or Webmaster figures only when the data is available; mark demand
as unverified otherwise. Do not invent search volume, claim a guaranteed rank,
or use keyword density, word count or a numeric uniqueness score as proof that
a page is useful.

Treat the page copy as frozen after first production publication, as required
by the project rule in `AGENTS.md`. Finish and approve the full page before
publishing. The freeze is a conservative project policy based on observed
ranking sensitivity, not a claim that Yandex forbids edits or sets a universal
character threshold. A dynamic data component needs its own source of truth,
owner, update contract and fallback; changing page text through such a
component is still a content change.

Use Yandex's published guidance as the primary quality source:

- [Unhelpful content](https://yandex.ru/support/webmaster/ru/threat/useless-content?lang=ru)
  warns that mechanically templated pages can be unhelpful even when wording
  is formally unique.
- [Low-value and low-demand pages](https://yandex.ru/support/webmaster/ru/site-indexing/low-demand?lang=ru)
  covers near-duplicates and pages that do not satisfy a distinct need.
- [SEO texts](https://yandex.ru/support/webmaster/ru/threat/seo-text)
  describes keyword lists and text expanded without reader value as spam.
- [How to improve search positions](https://yandex.ru/support/webmaster/ru/yandex-indexing/rank)
  says changes to page content can affect positions, alongside algorithm,
  index and competitor changes. It does not publish a fixed character
  threshold for edits.
