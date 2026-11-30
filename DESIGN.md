# Design rules

Source: Figma file `XUx8ftgAhJXcb57kMtjIVP` ("spec.openapis.org"), pages **Desktop**, **Mobile** and
**Home · Responsive**. Values marked _measured_ were taken from 1:1 frame renders because the
component had no published variable; everything else comes from Figma variables.

All tokens live in `src/app/tokens.css` as CSS custom properties and are exposed to Tailwind in
`tailwind.config.js`. Use the token, never the hex value.

## Colour

| Token                         | Light               | Dark             |
| ----------------------------- | ------------------- | ---------------- |
| `--color-bg-primary`          | `#f9fafa`           | `#101315`        |
| `--color-bg-secondary`        | `#eceef0`           | `#191d20`        |
| `--color-bg-tertiary`         | `#e1e4e6`           | `#23272a`        |
| `--color-bg-selected`         | `#f0f8ee`           | `#102611`        |
| `--color-bg-selected-hover`   | `#dcefd7`           | `#1a3e18`        |
| `--color-bg-brand-subtle`     | `#f0f8ee`           | `#102611`        |
| `--color-bg-info-subtle`      | `#eaf3ff`           | `#1a3049`        |
| `--color-fill-field-default`  | `#ffffff`           | `#15191c`        |
| `--color-text-primary`        | `#0b0d0e`           | `#f3f4f5`        |
| `--color-text-secondary`      | `#56595c`           | `#c7c8c9`        |
| `--color-text-tertiary`       | `#717477`           | `#a1a3a4`        |
| `--color-text-link`           | `#2f6e26`           | `#68b655`        |
| `--color-text-selected`       | `#245620`           | `#68b655`        |
| `--color-icon-primary`        | `#0b0d0e`           | `#f3f4f5`        |
| `--color-icon-secondary`      | `#56595c`           | `#c7c8c9`        |
| `--color-icon-disabled`       | `#c7c8c9`           | `#444749`        |
| `--color-icon-info`           | `#266abb`           | `#57a3ff`        |
| `--color-border-default`      | `#c7c8c9`           | `#444749`        |
| `--color-border-subtle`       | `#dadadb`           | `#282b2e`        |
| `--color-border-input`        | `#a1a3a4`           | `#56595c`        |
| `--color-border-selected`     | `#3e8a30`           | `#4da33c`        |
| `--color-border-info`         | `#81baff`           | `#235ea4`        |
| `--color-code-key`            | `#235ea4`           | `#81baff`        |
| `--color-code-string`         | `#2f6e26`           | `#68b655`        |
| `--color-code-number`         | `#9a8339`           | `#f7df94`        |
| `--color-code-punctuation`    | `#56595c`           | `#a1a3a4`        |
| `--color-bg-hover` _measured_ | `#f3f4f5`           | `#1e2225`        |
| `--color-scrim` _measured_    | `rgba(11,13,14,.5)` | `rgba(0,0,0,.6)` |

## Typography

Families: `Geist` (sans) and `Geist Mono` (mono).

| Style        | Size / line | Weight             | Tracking       |
| ------------ | ----------- | ------------------ | -------------- |
| Heading/H1   | 40 / 48     | 600                | -0.6           |
| Heading/H2   | 32 / 40     | 600                | -0.3           |
| Heading/H3   | 24 / 32     | 600                | 0              |
| Body/Large   | 20 / 32     | 400                | 0              |
| Body/Medium  | 17 / 28     | 400, 500           | 0              |
| Body/Small   | 15 / 24     | 400, 600           | 0              |
| Body/XSmall  | 13 / 20     | 400, 600           | 0              |
| Label/Medium | 15 / 20     | 600                | 0              |
| Caption      | 13 / 18     | 600                | 0.1            |
| Overline     | 12 / 16     | 600                | 0.8, uppercase |
| Code/Block   | 14 / 22     | 400 (Emphasis 500) | 0              |
| Code/Small   | 12 / 18     | 400                | 0              |
| Code/XSmall  | 11 / 14     | 400                | 0              |

Below 1024 px (_measured_ from Home · Responsive and Mobile): H1 32/38, H2 28/34, H3 20/28,
lead 17/28, home pointers 16/26, Body/Small 15/22, breadcrumbs 13/18.

Card titles and spec headings deeper than H3 use 20/28 semibold (_measured_).

## Spacing and radius

Spacing scale: `0 2 4 6 8 12 16 24 32`. Radius: `2xs 2`, `xs 4`, `sm 8`, `md 12`, `full 999`.

Vertical rhythm in the main column (_measured_, all frames): every block is separated by **16**.
Headings carry their own top padding: H2 block `pt 32 / pb 8`, H3 block `pt 16 / pb 0`. A heading
description or lead sits **12** below its heading.

## Layout grid

| Viewport | Header      | Sidebar | Main padding (x / top) | Content max | Bottom |
| -------- | ----------- | ------- | ---------------------- | ----------- | ------ |
| ≥ 1920   | desktop, 64 | 280     | 96 / 56                | 1200        | 96     |
| 1440     | desktop, 64 | 280     | 80 / 48                | 960         | 96     |
| 1280     | desktop, 64 | 256     | 64 / 48                | 896         | 96     |
| 1024     | desktop, 64 | 240     | 48 / 40                | 688         | 80     |
| 768      | mobile, 64  | drawer  | 40 / 32                | fluid       | 64     |
| < 768    | mobile, 64  | drawer  | 20 / 24                | fluid       | 64     |

- Prose measure is **720** wide; cards and tables use the full content width.
- Spec pages add an "On this page" column of **240** at ≥ 1280. They use the same left and top
  padding as every other page, so breadcrumbs and title stay in place when moving between a
  family page and a spec version (the Figma spec frames use 40 top and 32 left at 1280; this is a
  deliberate change). Their prose is 720 wide, 688 at 1280 next to the "On this page" column.
- Anchor targets land 16 below the header (`scroll-padding-top` on `html`, the only offset). The
  "On this page" highlight uses the same offset, and the section that was jumped to stays
  highlighted until the page is scrolled.
- Sidebar: `px 16 / py 24`, 1 px `border-subtle` on the right, items separated by 2.
- The home page uses its own grid; see [Home · Lite](#home--lite).
- Footer: `px 24 / py 24`, 1 px `border-subtle` on top; stacked below 1024 with `px 40` (20 on mobile).
- Only the page content scrolls. The header stays at the top at every width; at ≥ 1024 the sidebar
  fills the height below it and scrolls on its own, and "On this page" stays below the header.
  The sidebar keeps its scroll position across page loads, so the item that was clicked stays where
  it was.
- The footer is full width and **73** high at ≥ 1024 (`--footer-height`). It is drawn over the
  bottom of the sidebar instead of pushing it: the sidebar column extends 73 under the footer, and
  the sidebar list ends with 73 of extra padding so its last item stays reachable.

## Components

| Component       | Rules                                                                                                                                                                                                                                                                                                                                                                           |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Docs Header     | h 64, px 24, `bg-primary`, bottom `border-subtle`. Logo 121.6×32, 1×20 divider `border-default`, gap 16, site name Label/Medium. Actions gap 8: Search Field 240, GitHub and theme icon buttons (24 icon, p 8, round). Mobile: logo 106.4×28 at x 20, search and menu icon buttons 40.                                                                                          |
| Search Field    | h 36 (48 in palettes and drawer), px 8, gap 8, radius sm, `fill-field-default`, 1 px `border-input`, 16 search icon, placeholder Body/Small `text-tertiary`, Shortcut chip.                                                                                                                                                                                                     |
| Shortcut        | px 4, radius 2xs, `bg-tertiary`, Code/Small `text-secondary`.                                                                                                                                                                                                                                                                                                                   |
| Select          | h 36 (48 in drawer), px 12, gap 8, radius sm, `fill-field-default`, 1 px `border-input`, Body/Small, 16 chevron.                                                                                                                                                                                                                                                                |
| Nav Item        | h 36, pl 8, pr 8, gap 6, radius xs, Label/Medium. Active: `bg-selected`, `text-selected`. Child items indent to 24, Body/Small `text-secondary`.                                                                                                                                                                                                                                |
| Contents Item   | py 4, pr 8, radius xs, gap 4; indent 4 / 14 / 24 per depth; 16 toggle slot; number bubble (px 4, py 2, radius xs, `bg-tertiary`, Code/XSmall `text-secondary`); label Body/XSmall, depth 1 semibold `text-primary`, deeper regular `text-secondary`, the current page `text-primary`. Active anchor: `bg-selected`, bubble `bg-selected-hover`, label semibold `text-selected`. |
| Breadcrumb Item | Body/XSmall `text-secondary`, 16 separator, gap 4; current item `text-primary`.                                                                                                                                                                                                                                                                                                 |
| Heading Anchor  | number `text-tertiary` + title `text-primary`, gap 12. H2: pt 32, pb 8. H3: pt 16. Hover shows the 16 anchor icon.                                                                                                                                                                                                                                                              |
| Lozenge         | px 6, py 2, radius xs, Caption. Neutral: `bg-tertiary` `text-secondary`. Brand: `bg-brand-subtle` `text-selected`.                                                                                                                                                                                                                                                              |
| Metadata        | `bg-secondary`, radius md, px 20, py 16. Rows gap 8: key 140 wide (Body/XSmall semibold `text-secondary`), gap 16, value Body/Small. Footer link 16 below. Mobile: px 16, py 12, stacked key/value.                                                                                                                                                                             |
| Table           | Header cells `bg-secondary`, bottom `border-default`, px 16, py 12, Body/XSmall semibold `text-secondary`. Body cells px 16, py 12, bottom `border-subtle`. Field tables: 220 / 200 / rest; field name Code/Block Emphasis + `required` Lozenge; type Code/Block with `text-link` references; description Body/Small. Below 768 the table becomes a field list.                 |
| Callout (info)  | `bg-info-subtle`, 3 px left `border-info`, radius sm, pl 13, pr 16, py 12, gap 12, 20 info icon `icon-info`; title Body/Small semibold, body Body/Small, gap 2.                                                                                                                                                                                                                 |
| Tabs / Tab      | gap 4, h 40. Tab px 12, py 8, radius sm, Label/Medium `text-secondary`; selected `bg-selected` `text-selected`.                                                                                                                                                                                                                                                                 |
| Code Block      | `bg-secondary`, radius md. Header h 32, px 16, bottom `border-default`, language label Caption `text-secondary`, 16 copy icon. Body p 16, line numbers `text-tertiary`, gap 16, Code/Block. Syntax: keys `code-key`, strings `code-string`, numbers `code-number`, punctuation `code-punctuation`.                                                                              |
| Docs Pager      | `bg-secondary`, radius sm, px 16, py 12, gap 2. Direction Body/XSmall `text-secondary`; title Body/Medium Medium `text-link` with 16 chevron. Two columns, gap 24, 16 below a divider.                                                                                                                                                                                          |
| TOC Item        | py 4, Body/XSmall `text-secondary`, 1 px left `border-subtle`; level 1 pl 12, level 2 pl 24. Active: 2 px `border-selected`, `text-selected`. Overline title, then 12 gap.                                                                                                                                                                                                      |
| Search palette  | 640 wide at top 120, `fill-field-default`, 1 px `border-subtle`, radius md. Query p 12 with 48 Search Field; results p 8, group Overline `text-tertiary` (px 12, pt 12, pb 6), Menu Item h 40, px 12, radius sm, active `bg-hover`; hints bar `bg-secondary`, top `border-subtle`, px 16, h 41. Mobile: full width, query h 72 with Cancel button.                              |
| Drawer (mobile) | 320 wide over the scrim. Header h 64 (logo + 40 close). Controls p 16, gap 12: Search Field 48, Select 48. Scrollable nav. Footer: theme switch (36×20) row + links.                                                                                                                                                                                                            |

## Home · Lite

The home page (`/`) follows the **Home · Lite** Figma page (`34:350`, frames "MAIN · Home Lite",
"Home Lite · Breakpoints" and "Home Lite · Mobile"). It has its own token set, `--lite-*` in
`tokens.css`, exposed in Tailwind as `lite-*` colours, `text-lite-*` sizes and the `lite-tag` /
`lite-card` radii. No other page uses them.

### Lite colour

| Token                | Light (CURRENT) | Dark      |
| -------------------- | --------------- | --------- |
| `bg/page`            | `#f7f8f9`       | `#101315` |
| `bg/surface`         | `#eceef0`       | `#1e2225` |
| `bg/surface-hover`   | `#e0e3e6`       | `#23272a` |
| `bg/raised`          | `#ffffff`       | `#191d20` |
| `text/heading`       | `#1f2326`       | `#f3f4f5` |
| `text/primary`       | `#585c61`       | `#f3f4f5` |
| `text/secondary`     | `#585c61`       | `#c7c8c9` |
| `text/tertiary`      | `#74787c`       | `#a1a3a4` |
| `nav/text`           | `#6fa245`       | `#8bbf5e` |
| `nav/text-active`    | `#5a7e1d`       | `#8bbf5e` |
| `border/default`     | `#e4e6e8`       | `#282b2e` |
| `border/strong`      | `#d3d6d9`       | `#444749` |
| `accent/text`        | `#6fa245`       | `#8bbf5e` |
| `accent/fill`        | `#6fa245`       | `#6fa245` |
| `accent/fill-hover`  | `#5a7e1d`       | `#5a7e1d` |
| `accent/on-fill`     | `#ffffff`       | `#ffffff` |
| `accent/subtle`      | `#eef5e8`       | `#1f2a14` |
| `accent/subtle-text` | `#5a7e1d`       | `#8bbf5e` |

Dark `bg/surface-hover`, `nav/text-active` and `accent/fill-hover` were not in the exported
variables; they are inferred (see open items).

### Lite type

Display 48/56 SemiBold −1 (32/40 −0.3 below 1024) · H2 28/36 SemiBold −0.3 · H3 20/28 SemiBold ·
Lead 18/28 (16/24 below 768) · Body 16/24 · Small 14/20 · Label 15/20 Medium · Mono 13/20.

### Lite layout

| Viewport  | Header               | Container x | Main top / bottom | Section gap | Card padding   | Registries        |
| --------- | -------------------- | ----------- | ----------------- | ----------- | -------------- | ----------------- |
| ≥ 1280    | Lite header          | 80, ≤ 1120  | 72 / 96           | 64          | 40             | 3 columns, gap 16 |
| 1024–1279 | Lite header          | 80          | 72 / 96           | 64          | 32 (schema 40) | 2 columns, gap 16 |
| 768–1023  | Docs header (mobile) | 40          | 72 / 96           | 56          | 32             | 2 columns, gap 16 |
| < 768     | Docs header (mobile) | 20          | 32 / 48           | 48          | 24             | 1 column, gap 12  |

- Content is at most 1120 wide and centred (`max-w-lite` = 1120 + 2 × 80).
- Lite header: 64 high with a 1 px `border/default` bottom, sticky. Logo 121.6 × 32, 12 to
  "Publications" (Label, `text/primary`), 32 to the nav. Nav links 36 high, px 12, gap 4, Label
  `nav/text`. On the right, 8 apart: the search field (260 × 36, `bg/surface`, radius 8, px 12,
  gap 8, Small `text/tertiary`), the GitHub link and the theme toggle (40 round icon buttons,
  `text/heading`, `bg/surface` on hover). The GitHub link and theme toggle are not in the Figma
  frame; they were added on request and use the inner pages' header buttons. Below 1280 the search
  field shrinks to keep at least 32 from the nav (129 wide at 1024); when its content box is under
  186 it shows "Search" instead of the full placeholder, so the text is never cut off.
- Hero: Display `text/heading`, 16 to the lead (≤ 720 wide), 16 to the hint line (Small, gaps 6).
- Specifications: label (Label `text/tertiary`), 24 to the tabs, 24 to the card. Tabs: H2 (H3 below
  768), pb 16, gap 40 / 32 / 24, selected has a 2 px `accent/text` underline over the 1 px
  `border/default` rule. Tab version chip: Mono, px 8, py 2, radius 6; hidden below 768.
- Spec card: `bg/raised`, radius 20. Two columns at ≥ 1024: about | versions 520 with gap 64
  (1:1 with gap 48 at 1024–1279); stacked below with gap 32. Title H2, 12 to the Body description,
  "Read" button 40 high (px 16, gap 8, radius 8, Label on `accent/fill`) 32 below, aligned to the
  bottom when the versions column is taller.
- Versions: "All versions" Label, 16 to the rows, rows 16 apart. Branch label Mono `text/tertiary`
  32 wide, then chips (gap 8, wrapping) 16 to the right (8 at 1024–1279 and below 768). Chip: Mono,
  px 12, py 6, 1 px `border/strong`, radius 8, 34 high. Latest chip: `accent/subtle`, no border,
  32 high, version in Mono and "latest" in 13 px sans, gap 8.
- Schema iterations: a disclosure under a 1 px `border/default`. Title H3, 12 to the hint (Small
  `text/tertiary`, hidden below 768), chevron at the right. Open: notes (Small, ≤ 760, paragraphs
  12 apart) 24 below, then one group per minor version 24 below and 24 apart. Rows 10 apart
  (16 on mobile): chip in a 230 column, 16 to "download iteration:" and the dates; stacked on
  mobile with 6 between.
- Registries: H2, 6 to the Body description, 6 to the registry page link, 20 to the grid. Card:
  `bg/surface`, radius 12, px 20, py 16, title Label `text/heading` and Small description 2 apart,
  chevron 12 to the right of the text, content centred vertically.
- Lite footer: 72 high with a 1 px top border; copyright and links in one row from 768. Below 768
  it stacks with py 24 and 8 between the rows.

## Open items

- **Icons not yet exported from Figma.** `sun`, `menu`, `close`, `clear` and `arrowRight` in
  `src/lib/icons.ts` were drawn on the same grid and stroke weight because the Figma MCP seat limit
  was reached before they could be exported. Replace their paths once they are exported. Every
  other icon and the logo use the exact Figma paths.
- **Components derived from renders.** Callout, Code Block, Metadata, Nav Item, Search
  palette and the mobile Drawer had no reference code; their values were measured from 1:1 frame
  renders and are marked _measured_ above.
- **Content-driven differences.** The design uses shortened sample text. The site shows the real
  specification text, so the spec lead is the first sentence of the abstract and the rest follows
  the metadata box. Inline `code` in
  descriptions stays monospaced.
- **Home · Lite, not exported.** The Lite icons (search, chevron-down/up/right, close) and the
  component internals (Button, Nav Link, Spec Tab, Version Chip, Registry Item, Disclosure, Search
  Input) could not be read because of the seat limit. The page uses the matching main-DS icons and
  values measured from the 1:1 1440 render. Hover states are not drawn in any frame that was
  available: links underline, chips take the accent colour, cards and the search field take
  `bg/surface-hover`, the button takes `accent/fill-hover`.
- **Home · Lite, inferred.** Light `text/primary` and `text/secondary` are the same colour, so which
  one a layer uses only shows in dark mode, and no dark render was available. Descriptions and the
  lead use `text/secondary`; labels, chips and the "Publications" name use `text/primary`.
- **Home · Lite, deliberate differences.** The mobile footer is 117 high (py 24 on both sides; the
  default mobile frame draws 97, the expanded one 117). The footer credits the copyright holder of
  the rest of the site (The Linux Foundation) instead of the frame's "© 2025 OpenAPI Initiative". The schema notes are the published text, not the frame's shortened sample.
