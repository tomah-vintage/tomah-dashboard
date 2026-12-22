Tomah Admin is the restaurant owner's back office: orders, floor plan, menu, banners, reviews, settings and e-barimt in one calm, warm workspace. It is a tool people keep open through a whole service, so it stays quiet: white cards on a warm ground, near-black ink, and one ember accent that marks where you are and what is live. Every screen is built from the same shell, page header, card, toolbar and table, so a restaurant learns the pattern once.

## Principles

- **Service first.** The things that change during a shift (new orders, occupied tables, today's revenue) sit at the top and carry the only colour. Settings and history stay neutral.
- **One pattern per job.** A list is always a `DataTable` inside a `Card` under a `Toolbar`. A form is always `Card` sections with labels above fields and one sticky save bar. Never invent a new header, hero banner or button style for one page.
- **Say it in Mongolian, plainly.** Real labels, sentence case, no raw enum values or English UI words.
- **Honest numbers.** A figure is shown with its period and its comparison; when there is no earlier period to compare, say so instead of showing "+100%".

## Content

**Voice.** Address the owner politely and directly, as a helpful manager would. Buttons are verbs in the infinitive (`Хадгалах`, `Хоол нэмэх`, `Экспортлох`, `Цуцлах`). Descriptions under page titles say what the page is for in one line: "Захиалгыг хянах, төлөв өөрчлөх".

**Casing.** Sentence case everywhere, including table headers, badges and tabs. Never uppercase Cyrillic (`ЗАХИАЛГЫН ДЭЛГЭРЭНГҮЙ` becomes `Захиалга`). Restaurant data (dish names such as Buuz, Tsuivan) is shown exactly as the owner typed it.

**No raw system values.** Show category names, not ids or enums: `1` or `APPETIZERS` becomes `Зууш`. Status words come from the vocabulary below, never from the database.

**No English chrome.** `Reset` → `Анхны байдал`, `Fit All` → `Бүгдийг харуулах`, `4 seats` → `4 суудал`, `Hero загвар` → `Том баннер`.

**Numbers and money.** Tugrik amounts use comma thousands, no decimals and the ₮ sign directly after the number: `12,000₮`, `1,284,000₮`. Never `₮5000.00` or `0.00`. Counts take their noun: `3 захиалга`, `2 ширээ`. All figures use tabular numerals (`.num`).

**Dates and times.** Short form in tables `12.20 14:15`; with year `2026.12.20`; long form in sentences `2026 оны 12-р сарын 20`. Today and yesterday are written as words: `Өнөөдөр 14:15`, `Өчигдөр 09:02`. Durations count down in days: `364 хоног үлдсэн`.

**Status vocabulary.** One word per state, the same on every page.

| Object | State → word | Badge tone |
| --- | --- | --- |
| Order | Шинэ · Бэлтгэж байна · Бэлэн · Дууссан · Цуцалсан | brand · info · warning · success · danger |
| Order type | Газар дээр · Авч явах | neutral |
| Table | Сул · Эзлэгдсэн · Захиалгатай | success · brand-strong fill · warning |
| Menu item | Идэвхтэй · Идэвхгүй · Онцлох | success · neutral · brand |
| Plan | Идэвхтэй · Дуусах дөхсөн · Хугацаа дууссан | success · warning · danger |
| Banner | Идэвхтэй · Төлөвлөсөн · Дууссан | success · info · neutral |
| E-barimt | Идэвхтэй · Идэвхгүй | success · neutral |

`Боломжтой` and `Идэвхтэй` meant the same thing on different pages; use `Идэвхтэй` only.

**Empty and loading.** An empty state says what will appear and how to make it appear: "Шүүмж хараахан алга. Хэрэглэгч захиалгаа үнэлмэгц энд харагдана." Loading shows `Skeleton` rows in the shape of the content, never a lone spinner with "ачааллаж байна…".

**No emoji** in UI copy or as icons.

## Visual foundations

**Colour.** Paint the page with `bg`, put content on `surface` cards, and use `surface-sunken` for table headers, segmented tracks, placeholders and disabled fields. Text is `ink`; secondary text `ink-muted`; placeholders, timestamps and helper text `ink-subtle`. All three meet 4.5:1 on `bg`, `surface` and `surface-sunken` in both themes.

- `brand` (ember) is a mark, not a paint: the active nav icon, chart series, a selected chip's ring, the focus ring. It never fills a large area and never carries small text.
- `brand-strong` is the brand's text colour (links, `Бүгдийг харах`) and the fill of an occupied table, with `on-brand-strong` on top. `brand-soft` is the tint behind the active nav item and selected chips.
- `action` / `on-action` is the primary button. Use one primary button per view; everything else is `secondary` or `ghost`.
- Status tones `success`, `warning`, `danger`, `info` each have a `-soft` ground. A status always carries its word (and a dot or icon), never colour alone.
- Destructive is `danger`, and appears as a solid button only inside a confirm dialog. Row delete actions are `danger-ghost` icon buttons, so a list is not a column of red.
- Charts draw the current period in `chart-primary`, the previous period in `chart-compare`, gridlines in `chart-grid`.

**Type.** One family, Manrope, chosen because it covers Mongolian Ө ө Ү ү and the ₮ sign and has tabular figures (Inter Tight, Rubik and Geologica also do; Onest and Golos lack ₮). Use the styles: `page-title` once per page, `section-title` for big card titles, `card-title` for card and dialog headers, `kpi-value` for stat figures, `body` for everything else, `body-strong` for amounts and names in rows, `label` for field labels and column headers, `small` for meta. Nothing is set below 13px.

**Spacing and layout.** A 4px scale: `space-2` inside controls, `space-3` between buttons, `space-6` card padding and grid gaps, `space-8` between the page header and content, `space-12` between major sections. The shell is a `sidebar-width` sidebar on `surface` and a content column up to `content-max` on `bg`. Below 1024px the sidebar becomes a drawer behind `scrim`. Controls are `control-height` tall (32px for `sm`); table rows at least `row-height`.

**Shape and depth.** Cards and tables `radius-md` with a `border` hairline and `shadow-card`; controls `radius-sm`; dialogs `radius-lg`; badges and chips `radius-full`. Only floating things (menus, popovers, dialogs, a dragged table) take `shadow-pop`. No gradients, no coloured hero banners, no coloured left borders on cards.

**States.** Hover lightens to `surface-hover` (rows, nav, secondary buttons) or `surface-sunken` (ghost buttons). Focus is a 2px solid `focus` ring with a 2px offset on every interactive element, 3:1 on `surface` and `bg` in both themes. Disabled controls drop to 45% opacity and keep their label. Selected chips and the active nav item use `brand-soft`. Errors put `danger` on the field border and a `q-error` line under it.

**Motion.** Only colour transitions of about 120ms and the skeleton pulse; both stop under reduced motion.

**Imagery.** Dish photos are square, banners 16:9. With no photo, show a `q-thumb` with the dish's first letters on `brand-soft`, never the word "Зураг", an empty grey box or broken alt text.

## Iconography

Lucide icons (the set the app already uses), 20px, 1.75 stroke, `currentColor`; 18px inside buttons, 14–16px inside badges and links. One icon per meaning across the app:

| Area | Icon |
| --- | --- |
| Хяналтын самбар | `layout-dashboard` |
| Тайлан | `chart-column` |
| Захиалгууд | `shopping-bag` |
| Ширээ | `armchair` |
| Хоолны цэс | `utensils` |
| Ангилал | `tags` |
| Онцлох хоол | `star` |
| Баннер | `image` |
| Ажилтнууд | `users` |
| Үнэлгээ | `message-square-text` |
| Багц, төлбөр | `credit-card` |
| Тохиргоо | `settings` |
| E-barimt | `receipt-text` |

Each KPI card gets its own icon (`banknote` revenue, `shopping-bag` orders, `wallet` average order); never repeat one icon across a row.

There is no Tomah logo in this system yet. The sidebar shows the restaurant's own name in plain type beside a `q-brand__mark` with its initials; replace the mark with the restaurant's uploaded logo when there is one.

## Building with it

Load `tokens.css`, then `components.css`, then Lucide. Every component is plain HTML with `q-` classes, so it ports straight to React or to Tailwind. To use the tokens in Tailwind, map them in `tailwind.config`:

```js
theme: { extend: {
  colors: { bg: 'var(--bg)', surface: 'var(--surface)', sunken: 'var(--surface-sunken)', border: 'var(--border)',
    ink: { DEFAULT: 'var(--ink)', muted: 'var(--ink-muted)', subtle: 'var(--ink-subtle)' },
    brand: { DEFAULT: 'var(--brand)', strong: 'var(--brand-strong)', soft: 'var(--brand-soft)' },
    success: { DEFAULT: 'var(--success)', soft: 'var(--success-soft)' }, warning: { DEFAULT: 'var(--warning)', soft: 'var(--warning-soft)' },
    danger: { DEFAULT: 'var(--danger)', soft: 'var(--danger-soft)' }, info: { DEFAULT: 'var(--info)', soft: 'var(--info-soft)' } },
  borderRadius: { sm: 'var(--radius-sm)', md: 'var(--radius-md)', lg: 'var(--radius-lg)' },
  fontFamily: { sans: ['Manrope', 'system-ui', 'sans-serif'] } } }
```

Dark mode is `data-theme="dark"` on `<html>`; every token switches, so components need no dark variants of their own.
