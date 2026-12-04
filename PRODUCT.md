# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Business buyers evaluating an AI solution for their company. On a solution page, they need to decide whether the offer fits and understand what delivery includes before contacting the team.

## Product Purpose

Login AI presents AI services and industry or function-specific solutions in Russian and English. A solution page succeeds when a buyer can understand its scope and take the next step through the contact route.

## Positioning

Each solution groups relevant services around one industry or business function. Its page describes capabilities, delivery scope, process, fit, evidence and related work. The calculator provides an indicative B2B estimate; a project quote follows a brief.

## Operating Context

Visitors arrive on marketing pages, review a solution and its related services or cases, then use the contact route to discuss it. The site is statically generated from domain fixtures and locale dictionaries.

## Capabilities and Constraints

- The site supports Russian and English; user-facing copy must be supplied in both locales.
- Solution pages are composed from domain data and explicit page sections.
- Preserve the existing solution page content and functions when redesigning its presentation.
- Additions to solution copy must use facts already supported by the catalog or supplied source material. Do not add unsupported promises or numbers.

## Brand Commitments

- Product name: Login AI.
- Marketing copy uses direct, concrete language and states relevant limits and tradeoffs.

## Evidence on Hand

- Solution, service and case catalogs under `src/entities/`.
- RU and EN solution copy under `src/entities/solution/i18n/`.
- Published case records and their metrics under `src/entities/case/`.
- The project treats catalog claims and numbers as source material; do not invent customers, results or pricing.

## Product Principles

- Make the offer and its delivery scope clear before asking for contact.
- Keep solution claims tied to the catalog and documented evidence.
- Preserve a useful path from a solution to related services, cases and contact.
