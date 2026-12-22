# Tomah dashboard

## UI rule: follow the design system

All UI must follow `design/system/README.md` (rules, tokens, status vocabulary) and `design/system/COMPONENTS.md` (component markup). Reference screens are in `design/screens/` and `design/screens/png/`. Anything in `archive/` (old plans, GEMINI.md) is out of date; the project does not use Skeleton UI.

- Styles come from `src/lib/styles/tokens.css` and `src/lib/styles/components.css` (copies of `design/system/`; keep them in sync when the design changes). Use the `q-*` classes and the token-backed Tailwind utilities from `src/app.css` (`bg-surface`, `text-ink-muted`, `border-line`, `bg-brand-soft` …).
- No hex colours, no Tailwind palette colours (`bg-blue-600`, `text-gray-500` …), no gradients, no hero headers.
- Ink (`q-btn--primary`) is the main action, one per view. Ember (`brand`) is a marker, not a button colour. Row deletes are `danger-ghost` icon buttons behind `ConfirmDialog`.
- Mongolian only, sentence case, no emoji, nothing smaller than 13px. Lucide icons at 20px, stroke 1.75.
- Format with `$lib/utils/formatters`: money `12,000₮`, dates `2026.12.20`, times `14:15`, "Өнөөдөр 14:15". Don't write new formatters.
- Statuses use the words and tones from the README vocabulary (`getStatusLabel`/`getStatusTone` in `$lib/utils/orders` for orders).
- Loading = `q-skel` skeleton rows, not spinners. Empty = the `q-empty` pattern. No previous period = "Харьцуулах өмнөх үе алга", never "+100%".
- House components: `Button` (`q-btn`), `Badge` (`tone`), `PageHeader`, `StatCard`, `Thumb` in `$lib/components/ui`. Pages render inside the shell in `src/routes/+layout.svelte` (`q-shell` / `q-main` / `q-content`), so pages don't add their own page background or max-width wrapper.
- Dark mode is `data-theme="dark"` on `<html>`; tokens handle it, so don't write `dark:` variants.

## Running locally

The committed `.env` points at production. Run with `PUBLIC_BACKEND_URL=http://localhost:8000 npm run dev` against a local backend.
