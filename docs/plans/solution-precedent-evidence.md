# Precedent and publication gate: AI training and people operations

Checked against the current published case fixtures, localized case copy, and
solution publication filters on 2026-12-09. This records the LA-29 outcome; it
does not grant permission to publish a new case or broaden an existing one.

## Employee AI training (`ai-training`)

- **Search result:** No published case or article in the repository documents a
  delivery of practical AI training to client employees.
- **Permission and outcomes:** No source or permission for a training outcome,
  testimonial, or metric was found.
- **Decision:** Keep the RU/EN solution fixture at `draft: true`. It is excluded
  by `getSolutions()` and `getSolutionBySlug()`, so it does not enter the
  public solution catalog or generated detail route. Do not add it to homepage
  panels until a verified precedent and the LA-23 image gate are satisfied.

## People operations (`people-operations`)

- **Related published precedent:** `event-sales-analytics`, already published
  in RU and EN at `/ru/cases/event-sales-analytics/` and
  `/en/cases/event-sales-analytics/`. Its public copy describes analysis of
  amoCRM and conversation exports for an event-sales team, classifiers for
  dialogue types and manager reply quality, and delivery of 22 sales scripts.
  The published metrics are approximately 3.7k dialogues in the analysis set
  and approximately 1.3k with quality assessment.
- **Permission and scope:** The public case supports only those stated sales
  conversation and process-analysis facts. Its public status supports retaining
  those exact case facts in that case page. It does not grant evidence or
  permission to claim workforce monitoring, queue/backlog optimization,
  employee performance scoring, or results for other functions.
- **Decision:** The RU/EN copy is now scoped to the published sales-conversation
  case: amoCRM and dialogue exports, conversation-type and manager-message
  classifiers, segment analysis, and 22 sales scripts. It explicitly says the
  case does not establish queue analytics, workforce monitoring, or employment
  decisions. Keep the fixture at `draft: true` until the LA-23 image gate and
  the remaining publication checks are satisfied. This scope change does not
  create a new case or claim a measured sales outcome.

## Publication state

Both proposed solutions remain drafts in `src/entities/solution/model/fixtures/`.
The solution getters filter drafts before catalog, detail route, and sitemap
generation. The existing `event-sales-analytics` case remains the only public
source cited here; no new case, quote, customer identity, or metric is created.

## Verification

- `getSolutions()` and `getSolutionBySlug()` filter through `isPublished`.
- Solution draft route exclusion and richness are covered by the repository's
  solution tests; `npm run verify` excludes draft routes from the sitemap.
- This evidence review found no basis for changing either solution's current
  draft state.
