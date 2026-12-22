# Tomah dashboard redesign: handoff

This folder is the export of the redesign made in Claude (a design canvas plus a design system). Claude Code can't open those links, so everything needed to implement it is here.

```
design/
  README.md            this file: what to build and in what order
  system/README.md     THE rules: colour, type, spacing, copy, status words, icons
  system/COMPONENTS.md every component: when to use it, what it needs, example markup
  system/tokens.css    CSS custom properties (light + dark) and Manrope @font-face
  system/tokens.json   the same tokens as data
  system/components.css reference styles for every q- component
  system/fonts/        Manrope variable woff2 (latin, latin-ext, cyrillic, cyrillic-ext)
  screens/*.html       each redesigned screen as a static page (open in a browser)
  screens/png/*.png    full-page screenshot of each screen at 1440px
```

## The ask

Restyle the whole dashboard to this design system and keep following it for all future UI work. Match the screens' look and structure, but build them with this codebase's own Svelte components, routes, data loading and conventions. The HTML here is a visual reference, not code to paste.

## Rules that apply from now on

- Read `system/README.md` before any UI change. Use only its tokens: no new hex colours, no Tailwind palette colours (`blue-600`, `green-100`…), no gradients, no coloured hero headers.
- One layout on every page: the sidebar, then a page header (title, one-line description, actions on the right) sitting on the `bg` ground, then cards.
- Ink (`action`) is the primary button colour. Ember (`brand`) is only a marker: the active nav item, chart series, focus ring, occupied tables. One primary button per view; row deletes are quiet `danger-ghost` icon buttons with a confirm dialog.
- Money: `12,000₮` (comma thousands, no decimals, ₮ right after). Dates `2026.12.20`, times 24-hour `14:15`, "Өнөөдөр 14:15" for today. Put one formatter for each in `src/lib/utils` and use it everywhere.
- Status words and tones come from the vocabulary table in `system/README.md`. Show category names, never ids or enum values (`1`, `APPETIZERS`).
- No English UI chrome, no uppercase table headers, nothing under 13px, no emoji.
- Loading states are skeleton rows; empty states use the EmptyState pattern.
- Dish photos fall back to the dish's first two letters on `brand-soft`, never the word "Зураг" or broken alt text.

## Fitting it to this stack (SvelteKit, Tailwind 4, Skeleton, @lucide/svelte)

1. Move `system/tokens.css` into the app's styles, for example `src/lib/styles/tokens.css`, and move the fonts into `static/fonts/`, fixing the `@font-face` URLs to `/fonts/...`. Import it from `src/app.css`.
2. Expose the tokens to Tailwind 4 in `src/app.css`:

```css
@import 'tailwindcss';
@import './lib/styles/tokens.css';

@theme inline {
  --color-bg: var(--bg);
  --color-surface: var(--surface);
  --color-sunken: var(--surface-sunken);
  --color-hover: var(--surface-hover);
  --color-line: var(--border);
  --color-line-strong: var(--border-strong);
  --color-ink: var(--ink);
  --color-ink-muted: var(--ink-muted);
  --color-ink-subtle: var(--ink-subtle);
  --color-action: var(--action);
  --color-on-action: var(--on-action);
  --color-brand: var(--brand);
  --color-brand-strong: var(--brand-strong);
  --color-brand-soft: var(--brand-soft);
  --color-on-brand-strong: var(--on-brand-strong);
  --color-success: var(--success);
  --color-success-soft: var(--success-soft);
  --color-warning: var(--warning);
  --color-warning-soft: var(--warning-soft);
  --color-danger: var(--danger);
  --color-danger-soft: var(--danger-soft);
  --color-on-danger: var(--on-danger);
  --color-info: var(--info);
  --color-info-soft: var(--info-soft);
  --font-sans: Manrope, "Segoe UI", system-ui, sans-serif;
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
}
```

   Then `bg-surface text-ink border-line rounded-md` and so on map one-to-one to the design. Check this against the existing `tailwind.config.cjs` and `app.css` and remove whichever old theme colours they replace.
3. Turn the `q-` patterns in `system/COMPONENTS.md` into Svelte components under `src/lib/components/ui/` (Button, Badge, Card, StatCard, DataTable, PageHeader, Sidebar, Field, Switch, Chip, Notice, EmptyState, Skeleton, Dropzone, FloorTable). `system/components.css` has the exact values for each; translate them to Tailwind classes or keep them as component styles.
4. Where Skeleton UI components are used, restyle them with these tokens or replace them with the new components. Don't keep Skeleton's own theme colours alongside these.
5. Icons: `@lucide/svelte`, 20px, stroke 1.75. Use the names in `system/README.md` § Iconography (`layout-dashboard` → `LayoutDashboard`, and so on).
6. Dark mode: `data-theme="dark"` on `<html>` switches every token.

## Build order

1. Tokens, fonts, Tailwind theme, money/date formatters.
2. App shell: Sidebar (grouped: service, Цэс, Маркетинг, Байгууллага) and PageHeader, used by every route.
3. Shared components from step 3 above.
4. Screens, one route at a time, each checked against its PNG:

| Design | Screen in the app today |
| --- | --- |
| `dashboard` | Хяналтын самбар / Тойм дэлгэц |
| `report` | Тайлан / Захиалгын тайлан |
| `orders` | Захиалгууд / Захиалгын удирдлага |
| `tables` | Ширээний зохион байгуулалт / Ширээний удирдлага |
| `menu-items` | Хоолны цэс › Хоолны жагсаалт |
| `item-editor` | Хоол засах and Шинэ хоол нэмэх (one shared form) |
| `categories` | Хоолны цэс › Ангилал |
| `featured` | Онцлох хоол |
| `banners` | Баннерууд |
| `reviews` | Үнэлгээнүүд / Шүүмжийн хяналтын самбар |
| `settings`, `settings-*` | Тохиргоо (one page with tabs: Ерөнхий, Байршил, Ажлын цаг, Төлбөр) |
| `ebarimt` | E-barimt тохиргоо |
| `plan` | Захиалгын төлөв (rename to Багц ба төлбөр) |

Ажилтнууд (staff) and the sign-in page were not redesigned: apply the shell, page header, table and form patterns to them.

## Data notes

- The screens use sample figures for a busy week so density can be judged. Wire real data; don't copy the numbers.
- Stat cards compare with the previous equal period. If the API can't give the previous period, show "Харьцуулах өмнөх үе алга" instead of a percentage, never "+100%".
- Some screens show behaviour the backend may not support yet: next-step buttons on orders, the table side panel with QR, featured-dish ordering, category visibility switches, dish variants, banner schedule and status, opening hours, payment-method switches. Check each against the API; list any gaps instead of inventing endpoints.
