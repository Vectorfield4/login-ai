# Pindrop competitor inventory

Snapshot checked on 2026-12-21 against Pindrop's current public navigation and the linked official pages.

## Inventory

- `products/`: 8 records, including the Pindrop Platform umbrella and 7 named products or add-ons.
- `solutions/industries/`: 4 industry solution records.
- `solutions/use-cases/`: 6 use-case solution records.
- Each entity has `overview.md`, `index.json`, `features.json`, and `technologies.json`.
- The root `index.json` uses `schemas/catalog.schema.json`; category indexes use `schemas/entity-list.schema.json`; entity records use `schemas/entity.schema.json`; the feature and technology lists use their matching schemas.
- Empty `items` arrays mean the official page did not support a reliable entry for that section.

## Data contract and ownership

- **Source of truth:** the linked Pindrop page for each entity; the homepage navigation defines category membership.
- **Maintainer:** Login AI repository maintainers.
- **Readers:** product, content, and competitor research work in Login AI.
- **Refresh:** revisit the Products and Solutions navigation, confirm the category counts, then update each affected entity and this snapshot date.
- **Recovery:** the catalog is versioned with the repository and can be restored from Git history.

Keep descriptions concise and source-backed. Do not copy full Pindrop marketing copy or infer implementation details from a capability label.
