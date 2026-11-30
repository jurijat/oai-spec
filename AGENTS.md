# Repo conventions

## Code style

- **No comments in code.** Names and structure carry the meaning. This applies to `.ts`, `.tsx`,
  `.css`, and config files.
- Prettier is authoritative: single quotes, 100 columns, Tailwind class sorting.
- TypeScript strict. No `any`.
- Import app code through the `@/*` alias. Files under `tools/` run directly on Node 24 and import
  with explicit `.ts` extensions.

## Design

- `DESIGN.md` holds the rules taken from the Figma file. Every colour, size, space and radius comes
  from a token in `src/app/tokens.css`; Tailwind only exposes those tokens.
- Generated spec and registry HTML is styled by plain CSS in `src/app/globals.css`, outside the
  Tailwind layers, so its class names are never purged.

## Content

- Spec HTML (`oas/`, `arazzo/`, `overlay/`), schema iterations and registry entries keep the layout
  the upstream publishing workflows write to. Never hand-edit published spec HTML.
- `tools/build-content.ts` turns that content into `.content/*.json` and `public/` files before
  every build. Pages read only `.content/`.
- Registry entries and pages are Liquid + Markdown, rendered with liquidjs in Jekyll include mode.
  `_includes/*-entry.md` are site templates and may be edited.

## URLs

- Published addresses never change: `/oas/v3.2.1.html`, `/oas/latest.html`, `/oas/`,
  `/registry/format/`, `/registry/format/date.html`, `/api/*.json`, `/rss/feed.xml`, raw schema
  files.
- Spec sections live at `/<spec>/<version>/<section-id>`. The section id is the ReSpec anchor, so
  `/oas/v3.2.1.html#license-object` redirects to `/oas/v3.2.1/license-object#license-object`.
- Links are plain `<a>` elements: navigation is always a full page load and the RSC payloads are
  removed after export by `tools/finalize-export.ts`.
- `BASE_PATH` (empty on spec.openapis.org, `/<repo>` on a fork's GitHub Pages) prefixes every
  internal URL. `.content/` and the JSON in `public/` stay without it; add it where a URL is
  written out, with `withBase()` for an href, fetch or navigation and `withBaseHtml()` for
  generated HTML, both from `@/lib/site`. Assets referenced from CSS live in `src/assets/` so
  Next bundles them under the base path.

## Build

- `output: 'export'`. Everything is static; there is no server at runtime.
- `npm run build` runs content generation, `next build` and the export finaliser.
- `npm run serve` serves `out/` with GitHub Pages path resolution for local checks.
