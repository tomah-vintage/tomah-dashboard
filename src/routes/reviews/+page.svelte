<script lang="ts">
  import { createQuery } from "@tanstack/svelte-query";
  import { base } from "$app/paths";
  import { Search, Star, MessageSquare } from "@lucide/svelte";
  import { reviewQueries } from "$lib/queries/review-queries";
  import { Button } from "$lib/components/ui/button";
  import { PageHeader, StatCard } from "$lib/components/ui";
  import Badge from "$lib/components/ui/badge/Badge.svelte";
  import { formatDateTime, formatNumber } from "$lib/utils/formatters";
  import type { ReviewType } from "$lib/types/review";

  // shortcut: the API has no filters or ordering, so load the latest 100 and filter here; add
  // filterset/search/ordering to ReviewViewSet when a restaurant passes 100 reviews.
  const reviewsQuery = createQuery({ ...reviewQueries.getReviews({ page: 1, pageSize: 100 }), refetchOnWindowFocus: false });

  const typeLabels: Record<ReviewType, string> = { TASTE: "Хоол", SERVICE: "Үйлчилгээ", ENVIRONMENT: "Орчин" };

  let search = $state("");
  let rating = $state("");
  let type = $state("");

  const all = $derived(
    [...($reviewsQuery.data?.results ?? [])].sort((a, b) => b.created_at.localeCompare(a.created_at)),
  );
  const shown = $derived(
    all.filter(
      (r) =>
        (!rating || r.rating === Number(rating)) &&
        (!type || r.review_type === type) &&
        (!search || `${r.comment} ${r.user}`.toLowerCase().includes(search.trim().toLowerCase())),
    ),
  );
  const total = $derived($reviewsQuery.data?.count ?? 0);
  const avg = $derived(all.length ? all.reduce((s, r) => s + r.rating, 0) / all.length : 0);
  const fives = $derived(all.filter((r) => r.rating === 5).length);
  const thisMonth = $derived(all.filter((r) => r.created_at.slice(0, 7) === new Date().toISOString().slice(0, 7)).length);
</script>

<svelte:head>
  <title>Үнэлгээ | Qpick</title>
</svelte:head>

<PageHeader title="Үнэлгээ" description="Хэрэглэгчийн сэтгэгдэл, үнэлгээг хянана." />

<div class="grid gap-6 [grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr))]">
  <StatCard label="Нийт үнэлгээ" value={formatNumber(total)} note="Энэ сард {formatNumber(thisMonth)}" />
  <StatCard
    label="Дундаж үнэлгээ"
    value={all.length ? avg.toFixed(1) : "—"}
    note={all.length ? "5 онооноос" : "Эхний үнэлгээ ирэхэд харагдана"}
  />
  <StatCard
    label="5 одтой"
    value={formatNumber(fives)}
    note={all.length ? `Нийт үнэлгээний ${Math.round((fives / all.length) * 100)}%` : "Нийт үнэлгээний —"}
  />
</div>

<section class="q-card overflow-hidden">
  <div class="border-b border-line p-4">
    <div class="q-toolbar">
      <div class="q-affix q-affix--start q-toolbar__search">
        <span class="q-affix__start"><Search size={20} strokeWidth={1.75} aria-hidden="true" /></span>
        <input
          class="q-input"
          type="search"
          placeholder="Сэтгэгдэл, хэрэглэгчийн нэрээр хайх"
          aria-label="Сэтгэгдэл, хэрэглэгчийн нэрээр хайх"
          bind:value={search}
        />
      </div>
      <select class="q-select w-auto" aria-label="Үнэлгээ" bind:value={rating}>
        <option value="">Бүх үнэлгээ</option>
        {#each [5, 4, 3, 2, 1] as n}<option value={String(n)}>{n} од</option>{/each}
      </select>
      <select class="q-select w-auto" aria-label="Төрөл" bind:value={type}>
        <option value="">Бүх төрөл</option>
        {#each Object.entries(typeLabels) as [v, l]}<option value={v}>{l}</option>{/each}
      </select>
    </div>
  </div>

  {#if $reviewsQuery.isLoading}
    <div class="grid gap-3 p-4">
      {#each [1, 2, 3, 4] as _}<div class="q-skel h-12"></div>{/each}
    </div>
  {:else if $reviewsQuery.isError}
    <div class="p-4">
      <div class="q-notice q-notice--danger" role="alert">
        <p><strong>Үнэлгээ ачаалж чадсангүй</strong>Хуудсаа дахин ачаална уу.</p>
      </div>
    </div>
  {:else if all.length === 0}
    <div class="q-empty">
      <span class="q-empty__icon"><MessageSquare aria-hidden="true" /></span>
      <h3>Үнэлгээ хараахан алга</h3>
      <p>Хэрэглэгч захиалгаа үнэлмэгц энд харагдана. Ширээн дээрх QR код нь хэрэглэгчийг цэс рүү тань хөтөлнө.</p>
      <div class="q-empty__actions"><Button variant="secondary" href="{base}/seating">QR кодууд харах</Button></div>
    </div>
  {:else if shown.length === 0}
    <div class="q-empty">
      <span class="q-empty__icon"><Search aria-hidden="true" /></span>
      <h3>Илэрц олдсонгүй</h3>
      <p>Шүүлтүүрээ өөрчилж үзнэ үү.</p>
    </div>
  {:else}
    <div class="q-tablewrap">
      <table class="q-table">
        <thead>
          <tr><th>Хэрэглэгч</th><th>Үнэлгээ</th><th>Сэтгэгдэл</th><th>Төрөл</th><th class="end">Огноо</th></tr>
        </thead>
        <tbody>
          {#each shown as r (r.id)}
            <tr>
              <td class="font-semibold">{r.user}</td>
              <td>
                <span class="inline-flex items-center gap-1" aria-label="{r.rating} од">
                  <Star size={16} strokeWidth={1.75} class="fill-current text-brand" aria-hidden="true" />
                  <span class="num">{r.rating}</span>
                </span>
              </td>
              <td class="max-w-[480px] whitespace-normal">{r.comment || "—"}</td>
              <td><Badge plain>{typeLabels[r.review_type] ?? r.review_type}</Badge></td>
              <td class="end num text-ink-muted">{formatDateTime(r.created_at)}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
</section>
