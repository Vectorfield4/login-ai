---
name: Login AI
description: Shared visual system for the bilingual Login AI website.
colors:
  primary: "#D32F2F"
  primary-dark: "#9A0007"
  secondary: "#455A64"
  secondary-dark: "#1C313A"
  error: "#B71C1C"
  warning: "#F57C00"
  info: "#0288D1"
  success: "#2E7D32"
  background: "#FAFAFA"
  surface: "#FFFFFF"
  text: "rgba(0, 0, 0, 0.87)"
  text-secondary: "rgba(0, 0, 0, 0.6)"
  dark-background: "#121212"
  dark-primary: "#EF5350"
  dark-secondary: "#90A4AE"
typography:
  display:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  body:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  sm: "8px"
  md: "12px"
spacing:
  base: "8px"
  section: "48px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#FFFFFF"
    rounded: "{rounded.md}"
    padding: "12px 24px"
---

# Design System: Login AI

## Overview

Login AI uses one shared visual system across the Russian and English site. Its red action color, slate secondary color, clean surfaces and compact sans-serif typography keep services, solutions and editorial pages recognizably part of the same product. Light and dark themes are driven by shared StyleX tokens and the `data-theme` setting.

Solution detail pages can use a dossier-like reading order and section index, but they keep the same site palette, typography, surfaces, controls and theme behavior as neighboring pages.

## Colors

Red marks primary actions and selected states. Slate supports secondary actions and information. White and near-white surfaces keep long pages clear; dark mode switches to the shared near-black surface and corresponding readable tokens.

### Primary
- **Login AI Red** (`#D32F2F`): primary actions, selected states and focus indicators.
- **Dark Red** (`#9A0007`): deeper light-theme action state.

### Secondary
- **Slate** (`#455A64`): secondary actions and supporting emphasis.
- **Dark Slate** (`#1C313A`): deeper secondary state.

### Neutral
- **Page Background** (`#FAFAFA`): light page ground.
- **Surface** (`#FFFFFF`): cards and raised content.
- **Primary Text** (`rgba(0, 0, 0, 0.87)`): headings and body text.
- **Secondary Text** (`rgba(0, 0, 0, 0.6)`): supporting copy.
- **Dark Background** (`#121212`): dark-theme page and surface ground.

Use semantic tokens so the theme switch changes colors consistently. Do not introduce route-specific palettes for ordinary content pages.

## Typography

**Display Font:** system UI sans-serif stack  
**Body Font:** system UI sans-serif stack

**Character:** Clear, familiar sans-serif typography keeps interface and marketing content consistent. Hierarchy comes from the shared size, weight and line-height scale rather than a separate display face.

### Hierarchy
- **Display** (700, 2.75rem, 1.15 line-height): page titles.
- **Headline** (700, 2.25rem, 1.2 line-height): section headings.
- **Body** (400, 1rem, 1.6 line-height): descriptions and supporting copy.
- **Small text** (400, 0.875rem): labels and secondary interface copy.

Use the shared `Typography` component and tokens for page headings and body copy.

## Layout

The site uses an 8px spacing base, 48px section rhythm, and a 1120px content container with responsive side padding. Controls, cards and content blocks use shared components. Solution pages retain their existing section order and may add a compact sticky index, which collapses to a native disclosure on narrow screens.

## Elevation & Depth

Shared cards and prominent controls use the StyleX shadow scale. Borders and section surfaces use shared divider and background tokens. Avoid route-specific paper textures or replacing shared section backgrounds.

## Shapes

The shared shape scale uses 8px and 12px radii. Use 12px for cards, buttons and image surfaces unless an existing component specifies otherwise.

## Components

### Primary action
Use the shared contained `Button`: primary red, white label, 12px radius, tokenized spacing, hover and keyboard focus states.

### Solution contents index
The solution index uses shared text, surface, divider and primary-color tokens. Derive three groups from the typed solution model: solution, delivery and next step. Omit links for sections without data. Show compact grouped navigation on wide screens and a native disclosure on phones.

### Solutions hub
Pair a split introduction with the complete catalog. Keep card heights aligned within each row and preserve each solution's title, description, image and direct link. Detail pages share an offer hero, contents index and the existing data-driven sections.

### Solution delivery rows
Keep deliverables as open rows with shared dividers rather than introducing a separate palette or a repeated card grid.

## Do's and Don'ts

### Do:
- Use shared StyleX tokens and components for color, type, surface, radius and controls.
- Preserve light and dark theme behavior on every route.
- Keep page-specific structure inside the site's established visual system.
- Keep solution prices out of pages and cards; the calculator gives only an estimate.

### Don't:
- Add a second palette, font system or full-page texture to an existing site route.
- Add unsupported metrics, promises, testimonials or decorative badges.
