# Components

Each component is plain HTML with `q-` classes from `components.css`. Icons in the examples are Lucide (`<i data-lucide="name">`); in Svelte use `@lucide/svelte` with the same names in PascalCase.

## Button

Buttons trigger actions; one primary button per view, everything else secondary or ghost.

**Consumer provides:** a verb label in the infinitive (`Хадгалах`, `Хоол нэмэх`), an optional leading Lucide icon, and `aria-label` on icon-only buttons.

| Variant | Class | Use |
| --- | --- | --- |
| Primary | `q-btn q-btn--primary` | The one main action of the page or dialog: Хадгалах, Хоол нэмэх. |
| Secondary | `q-btn--secondary` | Supporting actions in a toolbar: Экспортлох, Шүүх. |
| Ghost | `q-btn--ghost` | Cancel, low-emphasis actions, icon buttons in rows. |
| Danger | `q-btn--danger` | Only the confirm button of a destructive dialog. |
| Danger ghost | `q-btn--danger-ghost q-btn--icon` | Delete in a table row. |
| Link | `q-link` | Navigation inside a card: Бүгдийг харах. |

Sizes: default 40px, `q-btn--sm` 32px for tables and dense toolbars; add `q-btn--icon` for square icon buttons.

- Do keep labels short and specific; "Хадгалах" not "Мэдээллийг хадгалах".
- Do disable a save button only while saving or when nothing changed, and keep its label.
- Don't put a solid red delete button in every row; use `danger-ghost` and confirm in a dialog.
- Don't colour a button with brand ember; ember is for marks, not actions.

```html
<div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center">
<button class="q-btn q-btn--primary"><i data-lucide="save"></i>Хадгалах</button>
<button class="q-btn q-btn--secondary"><i data-lucide="download"></i>Экспортлох</button>
<button class="q-btn q-btn--ghost">Цуцлах</button>
<button class="q-btn q-btn--danger"><i data-lucide="trash-2"></i>Устгах</button>
<button class="q-btn q-btn--primary" disabled>Хадгалах</button>
</div>
<div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-top:16px">
<button class="q-btn q-btn--primary q-btn--sm"><i data-lucide="plus"></i>Хоол нэмэх</button>
<button class="q-btn q-btn--secondary q-btn--sm"><i data-lucide="filter"></i>Шүүх</button>
<button class="q-btn q-btn--secondary q-btn--icon" aria-label="Шинэчлэх"><i data-lucide="refresh-cw"></i></button>
<button class="q-btn q-btn--ghost q-btn--icon q-btn--sm" aria-label="Засах"><i data-lucide="pencil"></i></button>
<button class="q-btn q-btn--danger-ghost q-btn--icon q-btn--sm" aria-label="Устгах"><i data-lucide="trash-2"></i></button>
<a class="q-link" href="#">Бүгдийг харах<i data-lucide="arrow-right"></i></a>
</div>
```

## Field

Fields collect one value each: a label above, the control, then help or error text below.

**Consumer provides:** a `q-label` linked by `for`/`id`, the control (`q-input`, `q-select`, `q-textarea`), optional `q-help`, and `q-error` plus `aria-invalid="true"` when invalid. Wrap related fields in `q-row` for a responsive two-column grid.

- Units sit inside the field with `q-affix` / `q-affix__end` (`₮`, `ккал`); search fields use `q-affix--start` with a `search` icon.
- Money inputs show grouped thousands (`5,000`) and never decimals.
- Mark optional fields with `<small>· заавал биш</small>` in the label instead of starring required ones.
- Placeholders show an example ("Жишээ нь: 650"), never the label again.
- Don't put labels inside the field or rely on placeholder text as the label.

```html
<div class="q-row" style="max-width:640px">
<div class="q-field"><label class="q-label" for="f1">Хоолны нэр</label><input class="q-input" id="f1" value="Бууз"></div>
<div class="q-field"><label class="q-label" for="f2">Үнэ</label><div class="q-affix"><input class="q-input num" id="f2" value="5,000" inputmode="numeric"><span class="q-affix__end">₮</span></div></div>
<div class="q-field"><label class="q-label" for="f3">Ангилал</label><select class="q-select" id="f3"><option>Зууш</option><option>Үндсэн хоол</option></select></div>
<div class="q-field"><label class="q-label" for="f4">Калори <small>· заавал биш</small></label><input class="q-input" id="f4" placeholder="Жишээ нь: 650" aria-invalid="true"><span class="q-error">Зөвхөн тоо оруулна уу</span></div>
<div class="q-field" style="grid-column:1/-1"><label class="q-label" for="f5">Тайлбар</label><textarea class="q-textarea" id="f5" placeholder="Хоолны орц, онцлогийг товч бичнэ үү"></textarea><span class="q-help">Цэсэн дээр хоолны нэрний доор харагдана.</span></div>
</div>
```

## Choice

Checkboxes choose items in a form or table; switches turn a setting on or off immediately.

**Consumer provides:** for `q-check`, an `<input type="checkbox">` and a label span (optional `<small>` explanation). For a switch, `<input class="q-switch" type="checkbox" role="switch">` inside a `q-setting` row with a bold title and a one-line `<p>` saying what changes.

- Use a switch for a setting that applies on save of its section (E-barimt, city tax); use a checkbox for a field inside a form (Идэвхтэй) and for row selection in tables.
- Write the setting title as the thing, not a question: "E-barimt идэвхжүүлэх", not "E-barimt идэвхжүүлэх үү?".
- Don't use a checkbox that looks unchecked for a setting that is already on; reflect saved state.

```html
<div style="display:grid;gap:4px;max-width:520px">
<label class="q-check"><input type="checkbox" checked><span>Идэвхтэй<small>Цэсэнд харагдаж, захиалга авна</small></span></label>
<div class="q-setting" style="border-top:1px solid var(--border);margin-top:12px"><div><b>E-barimt идэвхжүүлэх</b><p>Захиалга бүр дээр НӨАТ-ын баримт автоматаар үүснэ.</p></div><input class="q-switch" type="checkbox" role="switch" checked aria-label="E-barimt"></div>
<div class="q-setting"><div><b>Нийслэлийн татвар 2%</b><p>Архи, согтууруулах ундаа зардаг бол идэвхжүүлнэ.</p></div><input class="q-switch" type="checkbox" role="switch" aria-label="Нийслэлийн татвар"></div>
</div>
```

## Chip

Chips pick one or a few options from a short visible set, such as a dish's category.

**Consumer provides:** `<button class="q-chip" aria-pressed>` per option with the option's Mongolian label; a `check` icon on selected chips.

- Use chips for up to about eight options; beyond that use a `q-select`.
- Show the restaurant's category names, never system enums like `MAIN_COURSES`.
- A trailing "Ангилал нэмэх" chip may open the create dialog.

```html
<div class="q-chips"><button class="q-chip" aria-pressed="true"><i data-lucide="check"></i>Зууш</button><button class="q-chip" aria-pressed="false">Үндсэн хоол</button><button class="q-chip" aria-pressed="false">Амттан</button><button class="q-chip" aria-pressed="false">Ундаа</button><button class="q-chip" aria-pressed="false"><i data-lucide="plus"></i>Ангилал нэмэх</button></div>
```

## Dropzone

A dropzone uploads a dish photo or banner image, then becomes a preview with replace and remove actions.

**Consumer provides:** the accepted formats, aspect ratio and size limit in the hint line, a hidden file input, and the uploaded image (or the initials fallback) once set.

- Dish photos are 1:1, banners 16:9; say so in the hint.
- After upload show the image at its real ratio with "Солих" and "Устгах", not the dropzone again.
- Don't show an empty grey box with the word "Зураг"; use initials on `brand-soft`.

```html
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;max-width:620px">
<label class="q-drop"><i data-lucide="image-plus"></i><strong>Зураг оруулах</strong>Чирж оруулах эсвэл дарж сонгоно уу<br>JPG, PNG · 1:1 · 5MB хүртэл<input type="file" hidden></label>
<div style="display:grid;gap:8px"><div class="q-thumb q-thumb--lg" style="width:100%;height:auto;aspect-ratio:1;font-size:40px">Бу</div><div style="display:flex;gap:8px"><button class="q-btn q-btn--secondary q-btn--sm">Солих</button><button class="q-btn q-btn--danger-ghost q-btn--sm">Устгах</button></div></div>
</div>
```

## Badge

Badges show the state of one thing (an order, table, dish, plan) with a word and a dot.

**Consumer provides:** the state word from the status vocabulary in the README and its tone class: `q-badge--brand`, `--info`, `--warning`, `--success`, `--danger`, or none for neutral. `q-badge--plain` drops the dot for attributes that are not states (order type, Онцлох).

- One word per state across the app: `Идэвхтэй`, never `Боломжтой` on another page.
- Badges are not buttons; to change a status use a select or an action menu beside it.
- Don't use colour alone; the word must say the state.

```html
<div style="display:flex;flex-wrap:wrap;gap:8px">
<span class="q-badge q-badge--brand">Шинэ</span><span class="q-badge q-badge--info">Бэлтгэж байна</span><span class="q-badge q-badge--warning">Бэлэн</span><span class="q-badge q-badge--success">Дууссан</span><span class="q-badge q-badge--danger">Цуцалсан</span><span class="q-badge">Идэвхгүй</span>
</div>
<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px"><span class="q-badge q-badge--plain">Газар дээр</span><span class="q-badge q-badge--plain">Авч явах</span><span class="q-badge q-badge--brand q-badge--plain">Онцлох</span></div>
```

## Notice

Notices explain a page-level condition or rule above the content it affects.

**Consumer provides:** a tone (`q-notice` info, `--warning`, `--success`, `--danger`), a matching icon (`info`, `triangle-alert`, `circle-check`, `circle-alert`), a bold one-line title and one sentence of detail; optionally a `q-link` action.

- At most one notice per page; put it right under the page header or at the top of the card it concerns.
- Don't use a notice for a save confirmation; that is a toast.

```html
<div style="display:grid;gap:12px;max-width:640px">
<div class="q-notice"><i data-lucide="info"></i><p><strong>Онцлох хоол нүүр хуудсанд гарна</strong>Сонгосон хоолнууд хэрэглэгчийн аппын эхэнд тусгайлан харагдана.</p></div>
<div class="q-notice q-notice--warning"><i data-lucide="triangle-alert"></i><p><strong>E-barimt идэвхгүй байна</strong>Регистрийн дугаар, дүүргийн кодоо оруулж идэвхжүүлнэ үү.</p></div>
</div>
```

## Skeleton

Skeletons hold the shape of content while it loads, so the page does not jump.

**Consumer provides:** `q-skel` blocks sized like the content they replace: text lines, thumbnails, figures. Keep the real page header, toolbar and table header visible; only rows and figures become skeletons.

- Use skeletons for anything that loads in under a few seconds; never a lone spinner with "Тайлан ачааллаж байна…".
- The pulse stops under reduced motion.

```html
<div class="q-card" style="max-width:640px"><div style="display:grid;gap:14px;padding:20px 24px">
<div style="display:flex;gap:12px;align-items:center"><span class="q-skel" style="width:44px;height:44px;border-radius:8px"></span><div style="flex:1;display:grid;gap:8px"><span class="q-skel" style="width:40%"></span><span class="q-skel" style="width:24%;height:12px"></span></div><span class="q-skel" style="width:72px"></span></div>
<div style="display:flex;gap:12px;align-items:center"><span class="q-skel" style="width:44px;height:44px;border-radius:8px"></span><div style="flex:1;display:grid;gap:8px"><span class="q-skel" style="width:52%"></span><span class="q-skel" style="width:30%;height:12px"></span></div><span class="q-skel" style="width:72px"></span></div>
</div></div>
```

## Sidebar

The sidebar is the app's only navigation: the restaurant, then the pages grouped by job.

**Consumer provides:** the restaurant name and initials (or logo) in `q-brand`, `q-nav__item` links with a Lucide icon, `aria-current="page"` on the current page, optional `q-count` for live counts (new orders), and `q-nav__section` labels.

Order and grouping:
1. No label: Хяналтын самбар, Тайлан, Захиалгууд, Ширээ (what changes during service).
2. **Цэс:** Хоолнууд, Ангилал, Онцлох хоол.
3. **Маркетинг:** Баннер, Үнэлгээ.
4. **Байгууллага:** Ажилтнууд, Тохиргоо, Багц ба төлбөр, E-barimt.
5. Footer: the signed-in person and Гарах.

- Sub-pages are flat items under a section label, not a collapsing group whose parent looks disabled.
- The active item is `brand-soft` with a `brand-strong` icon; no rail on the right edge.
- Below 1024px the sidebar opens as a drawer from a menu button.

```html
<nav class="q-sidebar" style="height:520px;border:1px solid var(--border);border-radius:12px">
<div class="q-brand"><span class="q-brand__mark">TG</span><div><b>Test Guanz</b><small>Ресторан · Tomah</small></div></div>
<a class="q-nav__item" href="#" aria-current="page"><i data-lucide="layout-dashboard"></i>Хяналтын самбар</a>
<a class="q-nav__item" href="#"><i data-lucide="shopping-bag"></i>Захиалгууд<span class="q-count">3</span></a>
<a class="q-nav__item" href="#"><i data-lucide="armchair"></i>Ширээ</a>
<div class="q-nav__section">Цэс</div>
<a class="q-nav__item" href="#"><i data-lucide="utensils"></i>Хоолнууд</a>
<a class="q-nav__item" href="#"><i data-lucide="tags"></i>Ангилал</a>
<div class="q-nav__section">Маркетинг</div>
<a class="q-nav__item" href="#"><i data-lucide="image"></i>Баннер</a>
<a class="q-nav__item" href="#"><i data-lucide="message-square-text"></i>Үнэлгээ</a>
<div class="q-nav__foot"><a class="q-nav__item" href="#"><i data-lucide="settings"></i>Тохиргоо</a></div>
</nav>
```

## Tabs

Segmented controls switch a view's period or mode; tabs split one page into sections or status filters.

**Consumer provides:** for `q-seg`, buttons with `aria-pressed`; for `q-tabs`, links or `role="tab"` buttons with `aria-selected` / `aria-current`, optionally a `q-count`.

- Periods are one shared set everywhere: Өнөөдөр, Өчигдөр, 7 хоног, 30 хоног, Энэ сар, Өмнөх сар, then a date picker for a custom range. Drop near-duplicates like "Энэ долоо хоног" beside "Сүүлийн 7 хоног".
- Use status tabs above an orders table instead of a status dropdown, so counts are visible.
- Settings pages (Ерөнхий, Байршил, Ажлын цаг, Төлбөр, E-barimt) are tabs of one page, not separate heroes.

```html
<div style="display:grid;gap:20px">
<div class="q-seg" role="group" aria-label="Хугацаа"><button aria-pressed="false">Өнөөдөр</button><button aria-pressed="false">Өчигдөр</button><button aria-pressed="true">7 хоног</button><button aria-pressed="false">30 хоног</button><button aria-pressed="false">Энэ сар</button><button aria-pressed="false">Өмнөх сар</button></div>
<div class="q-tabs" role="tablist"><button role="tab" aria-selected="true">Бүгд <span class="q-count">12</span></button><button role="tab" aria-selected="false">Шинэ</button><button role="tab" aria-selected="false">Бэлтгэж байна</button><button role="tab" aria-selected="false">Дууссан</button><button role="tab" aria-selected="false">Цуцалсан</button></div>
</div>
```

## PageHeader

Every page opens with the same header: optional breadcrumbs, the title, one line of description, and the page's actions on the right.

**Consumer provides:** a `page-title` (`h1`), a one-sentence description of what the page is for, optional `q-crumbs` for sub-pages (edit, create), and up to three actions with the primary last.

- One header pattern on every page: no coloured gradient heroes (the old Settings and E-barimt pages), no icon beside the title.
- The header sits directly on `bg`, not in a white bar.
- Global counts ("Нийт захиалга: 3") belong in tabs or stat cards, not floating in the header.

```html
<header class="q-pagehead" style="margin:0">
<div><nav class="q-crumbs"><a href="#">Хоолнууд</a><i data-lucide="chevron-right"></i><span>Бууз</span></nav><h1>Хоол засах</h1><p>Цэсэнд харагдах мэдээлэл, үнэ, зургийг шинэчилнэ.</p></div>
<div class="q-pagehead__actions"><button class="q-btn q-btn--secondary">Цуцлах</button><button class="q-btn q-btn--primary"><i data-lucide="save"></i>Хадгалах</button></div>
</header>
```

## Card

Cards are the container for every block of content: a header with title, meta and one link or action, then the body.

**Consumer provides:** a `q-card__title`, optional `q-card__meta` (usually the period), at most one header action (`q-link` or a small button), the body content, and an optional `q-card__foot` for form actions.

- Cards sit on `bg` in a grid with `space-6` gaps; cards in a row end at the same height.
- Don't nest cards; use dividers (`border`) inside one card instead.
- Don't add coloured headers, left borders or gradients.

```html
<section class="q-card" style="max-width:560px">
<div class="q-card__head"><div><h2 class="q-card__title">Шилдэг хоолнууд</h2><p class="q-card__meta">Сүүлийн 7 хоног</p></div><a class="q-link" href="#">Бүгдийг харах<i data-lucide="arrow-right"></i></a></div>
<div class="q-card__body" style="display:grid;gap:12px">
<div class="q-item"><span class="q-thumb">Бу</span><div style="flex:1"><b>Buuz</b><span class="q-table__sub">2 захиалга</span></div><b class="num">10,000₮</b></div>
<div class="q-item"><span class="q-thumb">Цу</span><div style="flex:1"><b>Tsuivan</b><span class="q-table__sub">2 захиалга</span></div><b class="num">24,000₮</b></div>
</div></section>
```

## StatCard

Stat cards show one headline figure for the selected period with its comparison.

**Consumer provides:** a label with its own icon, the value (formatted money or count), and the delta against the previous equal period with its direction, or the line "Харьцуулах өмнөх үе алга" when there is no earlier data.

- Never show "+100%" for a first period; that is the no-baseline case.
- Up is `success` and down `danger` only for measures where up is good; for cancellations or refunds, invert.
- Keep four cards or fewer in a row: Орлого, Захиалга, Дундаж захиалга, and one live figure such as Сул ширээ.

```html
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px">
<div class="q-card q-stat"><span class="q-stat__label"><i data-lucide="banknote"></i>Орлого</span><span class="q-stat__value">1,284,000₮</span><span class="q-stat__delta"><b class="up"><i data-lucide="arrow-up-right"></i>12.4%</b>өмнөх 7 хоногоос</span></div>
<div class="q-card q-stat"><span class="q-stat__label"><i data-lucide="shopping-bag"></i>Захиалга</span><span class="q-stat__value">96</span><span class="q-stat__delta"><b class="down"><i data-lucide="arrow-down-right"></i>3.1%</b>өмнөх 7 хоногоос</span></div>
<div class="q-card q-stat"><span class="q-stat__label"><i data-lucide="wallet"></i>Дундаж захиалга</span><span class="q-stat__value">13,375₮</span><span class="q-stat__delta">Харьцуулах өмнөх үе алга</span></div>
</div>
```

## DataTable

Data tables list records (dishes, orders, categories) inside a card, with a toolbar above and pagination below.

**Consumer provides:** a `q-toolbar` (search first, then filters, then secondary and primary actions on the right), a `q-table` in `q-tablewrap`, rows whose first column identifies the record (`q-item` with `q-thumb` and a sub-line), and a `q-pager` with "1–20 / нийт 96".

- Column headers are sentence case `label` style on `surface-sunken`; sortable headers are buttons with `arrow-up-down`.
- Money and counts are right-aligned `.num` columns.
- Row actions sit at the end as small ghost icon buttons: edit (`pencil`) then delete (`danger-ghost`, `trash-2`). Clicking the row opens the record.
- Selecting rows swaps the toolbar for a `q-bulkbar` ("2 сонгосон · Идэвхгүй болгох · Устгах").
- Hide the pager when everything fits on one page.
- Below 600px, stack rows as cards; never let the page scroll sideways.

```html
<section class="q-card">
<div style="padding:16px"><div class="q-toolbar"><div class="q-affix q-affix--start q-toolbar__search"><span class="q-affix__start"><i data-lucide="search"></i></span><input class="q-input" placeholder="Хоол хайх"></div><select class="q-select" style="width:auto"><option>Бүх ангилал</option></select><div class="q-toolbar__end"><button class="q-btn q-btn--secondary"><i data-lucide="download"></i>Экспортлох</button><button class="q-btn q-btn--primary"><i data-lucide="plus"></i>Хоол нэмэх</button></div></div></div>
<div class="q-tablewrap"><table class="q-table"><thead><tr><th class="sel"><label class="q-check"><input type="checkbox" aria-label="Бүгдийг сонгох"></label></th><th><button>Хоол<i data-lucide="arrow-up-down"></i></button></th><th>Ангилал</th><th class="num"><button>Үнэ<i data-lucide="arrow-up-down"></i></button></th><th>Төлөв</th><th class="end"><span hidden>Үйлдэл</span></th></tr></thead><tbody>
<tr><td class="sel"><label class="q-check"><input type="checkbox" aria-label="Buuz"></label></td><td><div class="q-item"><span class="q-thumb">Бу</span><div><b>Buuz</b><span class="q-table__sub">Хонины мах, сонгино</span></div></div></td><td>Зууш</td><td class="num">5,000₮</td><td><span class="q-badge q-badge--success">Идэвхтэй</span></td><td class="end"><button class="q-btn q-btn--ghost q-btn--icon q-btn--sm" aria-label="Засах"><i data-lucide="pencil"></i></button><button class="q-btn q-btn--danger-ghost q-btn--icon q-btn--sm" aria-label="Устгах"><i data-lucide="trash-2"></i></button></td></tr>
<tr><td class="sel"><label class="q-check"><input type="checkbox" aria-label="Tsuivan"></label></td><td><div class="q-item"><span class="q-thumb">Цу</span><div><b>Tsuivan</b><span class="q-table__sub">Гоймон, үхрийн мах</span></div></div></td><td>Үндсэн хоол</td><td class="num">12,000₮</td><td><span class="q-badge">Идэвхгүй</span></td><td class="end"><button class="q-btn q-btn--ghost q-btn--icon q-btn--sm" aria-label="Засах"><i data-lucide="pencil"></i></button><button class="q-btn q-btn--danger-ghost q-btn--icon q-btn--sm" aria-label="Устгах"><i data-lucide="trash-2"></i></button></td></tr>
</tbody></table></div>
<div class="q-pager"><span>1–2 / нийт 2</span><nav><button aria-label="Өмнөх"><i data-lucide="chevron-left"></i></button><button aria-current="page">1</button><button aria-label="Дараах"><i data-lucide="chevron-right"></i></button></nav></div>
</section>
```

## EmptyState

Empty states fill a card or table that has nothing to show yet, and say what will appear and how.

**Consumer provides:** an icon in `q-empty__icon` (the page's own icon), a short title, one or two sentences of explanation, and at most two actions.

- Distinguish "nothing yet" (first use: explain and offer the first action) from "no results" (filters: offer "Шүүлтүүр цэвэрлэх").
- Keep the page header, tabs and stat cards visible; only the list area becomes the empty state.
- Don't show a chart axis with no data; show the empty state in the chart's card.

```html
<section class="q-card"><div class="q-empty"><span class="q-empty__icon"><i data-lucide="message-square-text"></i></span><h3>Үнэлгээ хараахан алга</h3><p>Хэрэглэгч захиалгаа үнэлмэгц энд харагдана. QR цэсэндээ үнэлгээ авах товчийг идэвхжүүлээрэй.</p><div class="q-empty__actions"><button class="q-btn q-btn--secondary"><i data-lucide="qr-code"></i>QR цэс харах</button></div></div></section>
```

## FloorTable

A floor table is one table on the floor plan, showing its number and live state.

**Consumer provides:** the table number, its shape (`q-ftable` square, `--round`, `--wide` for 6+ seats), its state class, and one detail line: seats when free (`Сул · 4`), the open bill when occupied (`12,000₮`), the time when reserved (`18:30`).

| State | Class | Look |
| --- | --- | --- |
| Сул | `q-ftable` | `surface` with a `success` border |
| Эзлэгдсэн | `q-ftable--occupied` | solid `brand-strong` with `on-brand-strong` text |
| Захиалгатай | `q-ftable--reserved` | `warning-soft` with a dashed `warning` border |

- The three states differ in lightness as well as hue, so they read in a dim dining room and for colour-blind staff.
- Selecting a table (`aria-selected`) opens its side panel: QR code, open order, actions.
- In edit mode tables can be dragged on a dot grid; outside edit mode they are not draggable.

```html
<div style="display:flex;flex-wrap:wrap;gap:24px;align-items:center">
<button class="q-ftable"><b>1</b><span>Сул · 2</span></button>
<button class="q-ftable q-ftable--occupied"><b>4</b><span>12,000₮</span></button>
<button class="q-ftable q-ftable--reserved q-ftable--round"><b>7</b><span>18:30</span></button>
<button class="q-ftable q-ftable--wide" aria-selected="true"><b>9</b><span>Сул · 6</span></button>
</div>
```
