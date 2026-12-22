<script lang="ts">
  import { derived, writable } from "svelte/store";
  import { Download, Calendar, Wallet, ShoppingBag, Receipt, CircleAlert, FileText } from "@lucide/svelte";
  import { PageHeader, StatCard } from "$lib/components/ui";
  import { Badge } from "$lib/components/ui/badge";
  import { Pagination } from "$lib/components/ui/pagination";
  import { createGetOrdersQuery } from "$lib/queries/order-queries";
  import { summarizeOrders } from "$lib/utils/order-utils";
  import { exportOrdersToCSV } from "$lib/utils/csv-export";
  import { formatDate, formatTime, formatPrice, formatNumber } from "$lib/utils/formatters";
  import { getStatusLabel, getStatusTone, getOrderTypeLabel } from "$lib/utils/orders";
  import { DateRange, OrderType, type Order, type OrderFilters } from "$lib/types/order";

  const PAGE_SIZE = 20;
  // shortcut: stats and breakdowns use the first 100 orders of the period (backend max_page_size);
  // upgrade when the backend gets an aggregate endpoint for arbitrary date ranges.
  const STATS_SIZE = 100;

  const periods: { value: DateRange; label: string }[] = [
    { value: DateRange.TODAY, label: "Өнөөдөр" },
    { value: DateRange.YESTERDAY, label: "Өчигдөр" },
    { value: DateRange.LAST_7_DAYS, label: "7 хоног" },
    { value: DateRange.LAST_30_DAYS, label: "30 хоног" },
    { value: DateRange.THIS_MONTH, label: "Энэ сар" },
    { value: DateRange.LAST_MONTH, label: "Өмнөх сар" },
  ];

  const filters = writable<OrderFilters>({ date_range: DateRange.LAST_7_DAYS, page: 1, page_size: PAGE_SIZE });
  const listQuery = createGetOrdersQuery(filters);
  const statsQuery = createGetOrdersQuery(
    derived(filters, ({ date_range, order_type }) => ({ date_range, order_type, page_size: STATS_SIZE })),
  );

  function setFilter(patch: Partial<OrderFilters>) {
    filters.update((f) => ({ ...f, ...patch, page: patch.page ?? 1 }));
  }

  // Mirrors the backend's filter_by_date_range so the label matches what is counted.
  function rangeLabel(range: DateRange | undefined) {
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    const day = (n: number) => new Date(t.getFullYear(), t.getMonth(), t.getDate() - n);
    const [start, end] =
      range === DateRange.TODAY ? [t, t]
      : range === DateRange.YESTERDAY ? [day(1), day(1)]
      : range === DateRange.LAST_7_DAYS ? [day(7), t]
      : range === DateRange.LAST_30_DAYS ? [day(30), t]
      : range === DateRange.THIS_MONTH ? [new Date(t.getFullYear(), t.getMonth(), 1), t]
      : [new Date(t.getFullYear(), t.getMonth() - 1, 1), new Date(t.getFullYear(), t.getMonth(), 0)];
    if (start.getTime() === end.getTime()) return formatDate(start);
    const e = formatDate(end);
    return `${formatDate(start)} – ${start.getFullYear() === end.getFullYear() ? e.slice(5) : e}`;
  }

  function where(o: Order) {
    if (o.table) return `Ширээ ${o.table.table_number}`;
    if (o.box) return o.box.box_number;
    return "—";
  }

  $: range = rangeLabel($filters.date_range);
  $: statsOrders = $statsQuery.data?.results ?? [];
  $: statsTotal = $statsQuery.data?.count ?? 0;
  $: s = summarizeOrders(statsOrders);
  $: partial = statsTotal > STATS_SIZE ? `Эхний ${STATS_SIZE} захиалгаар` : "";
  $: orders = $listQuery.data?.results ?? [];
  $: totalCount = $listQuery.data?.count ?? 0;
</script>

<svelte:head>
  <title>Тайлан | Tomah</title>
</svelte:head>

<div class="flex flex-col gap-6">
  <PageHeader title="Тайлан" description="Борлуулалт, захиалгын дэлгэрэнгүй. Хугацаагаар шүүж Excel файлаар экспортлоно.">
    <button class="q-btn q-btn--secondary" type="button" disabled={!statsOrders.length} on:click={() => exportOrdersToCSV(statsOrders)}>
      <Download strokeWidth={1.75} aria-hidden="true" />Экспортлох
    </button>
  </PageHeader>

  <div class="q-toolbar">
    <div class="q-seg" role="group" aria-label="Хугацаа">
      {#each periods as p}
        <button type="button" aria-pressed={$filters.date_range === p.value} on:click={() => setFilter({ date_range: p.value })}>
          {p.label}
        </button>
      {/each}
    </div>
    <span class="inline-flex items-center gap-2 font-bold num">
      <Calendar size={20} strokeWidth={1.75} aria-hidden="true" />{range}
    </span>
    <div class="q-toolbar__end">
      <select
        class="q-select"
        style="width: auto"
        aria-label="Захиалгын төрөл"
        value={$filters.order_type ?? ""}
        on:change={(e) => setFilter({ order_type: (e.currentTarget.value || undefined) as OrderType | undefined })}
      >
        <option value="">Бүх төрөл</option>
        <option value={OrderType.DINE_IN}>{getOrderTypeLabel(OrderType.DINE_IN)}</option>
        <option value={OrderType.TAKE_OUT}>{getOrderTypeLabel(OrderType.TAKE_OUT)}</option>
      </select>
    </div>
  </div>

  {#if $statsQuery.error || $listQuery.error}
    <div class="q-notice q-notice--danger" role="alert">
      <CircleAlert size={20} strokeWidth={1.75} aria-hidden="true" />
      <p><strong>Тайлан ачаалж чадсангүй</strong>{($statsQuery.error ?? $listQuery.error)?.message}</p>
    </div>
  {/if}

  <div class="grid gap-6" style="grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr))">
    {#if $statsQuery.isLoading}
      {#each Array(4) as _}
        <div class="q-card q-stat"><span class="q-skel" style="width: 40%"></span><span class="q-skel" style="height: 32px; width: 70%"></span></div>
      {/each}
    {:else}
      <StatCard label="Нийт орлого" icon={Wallet} value={formatPrice(s.revenue)} note={partial} delta={null} />
      <StatCard label="Захиалга" icon={ShoppingBag} value={formatNumber(statsTotal)} delta={null} />
      <StatCard label="Дундаж захиалга" icon={Receipt} value={formatPrice(s.aov)} note={partial} delta={null} />
      <StatCard
        label="Цуцалсан"
        icon={CircleAlert}
        value={formatNumber(s.cancelled)}
        note={statsOrders.length ? `Нийт захиалгын ${((s.cancelled / statsOrders.length) * 100).toFixed(1)}%` : "Захиалга алга"}
      />
    {/if}
  </div>

  <div class="grid gap-6" style="grid-template-columns: repeat(auto-fit, minmax(min(420px, 100%), 1fr))">
    {#each [
      { title: "Төлбөрийн хэлбэр", meta: "Орлогын хувиар", rows: s.payments, fmt: formatPrice },
      { title: "Захиалгын төрөл", meta: "Захиалгын тоогоор", rows: s.types.map((t) => ({ ...t, label: getOrderTypeLabel(t.label as OrderType) })), fmt: (n: number) => `${formatNumber(n)} захиалга` },
    ] as card}
      <section class="q-card">
        <div class="q-card__head"><div><h2 class="q-card__title">{card.title}</h2><p class="q-card__meta">{card.meta}</p></div></div>
        <div class="q-card__body grid gap-4">
          {#if $statsQuery.isLoading}
            {#each Array(3) as _}<span class="q-skel"></span>{/each}
          {:else if !card.rows.length}
            <p class="muted">Энэ хугацаанд мэдээлэл алга.</p>
          {:else}
            {#each card.rows as row}
              <div>
                <div class="mb-2 flex justify-between gap-3">
                  <b>{row.label}</b>
                  <span class="num"><b>{card.fmt(row.value)}</b> <span class="muted">· {row.pct}%</span></span>
                </div>
                <div class="h-2 rounded bg-sunken"><div class="h-2 rounded bg-chart-primary" style="width: {row.pct}%"></div></div>
              </div>
            {/each}
          {/if}
        </div>
      </section>
    {/each}
  </div>

  <section class="q-card overflow-hidden">
    <div class="q-card__head">
      <div><h2 class="q-card__title">Захиалгын жагсаалт</h2><p class="q-card__meta num">{range} · {formatNumber(totalCount)} захиалга</p></div>
    </div>
    <div class="h-4"></div>
    {#if !$listQuery.isLoading && !orders.length}
      <div class="q-empty">
        <div class="q-empty__icon"><FileText strokeWidth={1.75} aria-hidden="true" /></div>
        <h3>Захиалга алга</h3>
        <p>Энэ хугацаанд захиалга бүртгэгдээгүй байна. Өөр хугацаа сонгоно уу.</p>
      </div>
    {:else}
      <div class="q-tablewrap">
        <table class="q-table">
          <thead>
            <tr><th>Огноо</th><th>Захиалга</th><th>Төрөл</th><th>Ширээ</th><th>Төлбөр</th><th class="num">Дүн</th><th>Төлөв</th></tr>
          </thead>
          <tbody>
            {#if $listQuery.isLoading}
              {#each Array(8) as _}
                <tr>{#each Array(7) as _}<td><span class="q-skel"></span></td>{/each}</tr>
              {/each}
            {:else}
              {#each orders as o (o.id)}
                <tr>
                  <td><b class="num">{formatDate(o.created_at).slice(5)}</b><span class="q-table__sub num">{formatTime(o.created_at)}</span></td>
                  <td><b>#{o.daily_order_code ?? o.id}</b></td>
                  <td><Badge plain>{getOrderTypeLabel(o.order_type)}</Badge></td>
                  <td>{where(o)}</td>
                  <td>{o.payments?.[0]?.payment_method?.name ?? "—"}</td>
                  <td class="num"><b>{formatPrice(o.total_price)}</b></td>
                  <td><Badge tone={getStatusTone(o.order_status)}>{getStatusLabel(o.order_status)}</Badge></td>
                </tr>
              {/each}
            {/if}
          </tbody>
        </table>
      </div>
      <Pagination
        currentPage={$filters.page ?? 1}
        totalPages={Math.ceil(totalCount / PAGE_SIZE)}
        totalItems={totalCount}
        page_size={PAGE_SIZE}
        onPageChange={(page) => setFilter({ page })}
      />
    {/if}
  </section>
</div>
