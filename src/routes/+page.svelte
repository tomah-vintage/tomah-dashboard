<script lang="ts">
  // Matches design/screens/png/dashboard.png.
  import { get, writable } from "svelte/store";
  import { base } from "$app/paths";
  import { ArrowRight, Wallet, ShoppingBag, ReceiptText, Armchair, Store, TriangleAlert } from "@lucide/svelte";
  import { PageHeader, StatCard, Thumb } from "$lib/components/ui";
  import RevenueBars from "$lib/components/dashboard/RevenueBars.svelte";
  import ActiveOrders from "$lib/components/dashboard/ActiveOrders.svelte";
  import HallNow from "$lib/components/dashboard/HallNow.svelte";
  import { createGetInsightsQuery } from "$lib/queries/insights-queries";
  import { createGetTablesQuery } from "$lib/queries/seating-queries";
  import { createGetEbarimtConfigQuery } from "$lib/queries/restaurants/restaurant-ebarimt-queries";
  import type { RestaurantInsights, PlatformInsights } from "$lib/types/insights";
  import { TableStatus } from "$lib/types/seating";
  import { sessionStore } from "$lib/stores/sessionStore";
  import { formatDate, formatNumber, formatPrice } from "$lib/utils/formatters";

  const today = new Date();
  const PERIODS = [
    { label: "Өнөөдөр", days: 1, compare: "өчигдрөөс", meta: "Өнөөдрийн" },
    { label: "7 хоног", days: 7, compare: "өмнөх 7 хоногоос", meta: "7 хоногийн" },
    { label: "30 хоног", days: 30, compare: "өмнөх 30 хоногоос", meta: "30 хоногийн" },
    { label: "Энэ сар", days: today.getDate(), compare: "өмнөх ижил үеэс", meta: "Энэ сарын" },
  ];
  let period = PERIODS[1];
  const filters = writable({ days: period.days });
  $: filters.set({ days: period.days });

  const insightsQuery = createGetInsightsQuery(filters);
  $: insights = $insightsQuery.data as RestaurantInsights | PlatformInsights | undefined;
  $: isAdmin = $sessionStore.user?.role_name === "admin";
  $: o = insights ? ("platform_order_insights" in insights ? insights.platform_order_insights : insights.order_insights) : undefined;

  // API has no AOV growth; derive it from revenue and order growth: prevAOV = (R/(1+r)) / (O/(1+o)).
  $: aovGrowth = o && o.order_growth_percentage > -100
    ? ((1 + o.revenue_growth_percentage / 100) / (1 + o.order_growth_percentage / 100) - 1) * 100
    : null;

  const tablesQuery = createGetTablesQuery();
  $: tables = isAdmin ? [] : ($tablesQuery.data ?? []);
  $: free = tables.filter((t) => t.status === TableStatus.Available).length;

  // Queries must be created during init; the layout has already put the user in the store by then.
  const ebarimtQuery = createGetEbarimtConfigQuery(
    get(sessionStore).user?.role_name === "restaurant" ? get(sessionStore).user?.restaurant?.id : undefined,
  );
  $: ebarimtOff = $ebarimtQuery.data && !$ebarimtQuery.data.ebarimt_enabled;

  $: topItems = (insights?.top_menu_items ?? []).slice(0, 5);
  $: topMax = Math.max(1, ...topItems.map((i) => i.total_orders));
  $: rankings = insights && "restaurant_rankings" in insights ? insights.restaurant_rankings.slice(0, 5) : [];

  $: rangeText = period.days === 1
    ? formatDate(today)
    : `${formatDate(new Date(+today - (period.days - 1) * 86400000))} – ${formatDate(today).slice(5)}`;
  const weekday = ["Ням", "Даваа", "Мягмар", "Лхагва", "Пүрэв", "Баасан", "Бямба"][today.getDay()];
</script>

<svelte:head>
  <title>Хяналтын самбар | Tomah</title>
</svelte:head>

<div class="flex flex-col gap-6">
  <PageHeader title="Хяналтын самбар" description="{weekday} гараг, {formatDate(today)} · {period.meta} борлуулалт">
    <div class="q-seg" role="group" aria-label="Хугацаа">
      {#each PERIODS as p}
        <button type="button" aria-pressed={p === period} on:click={() => (period = p)}>{p.label}</button>
      {/each}
    </div>
  </PageHeader>

  {#if ebarimtOff}
    <div class="q-notice q-notice--warning">
      <TriangleAlert size={20} strokeWidth={1.75} aria-hidden="true" />
      <p class="flex-1"><strong>E-barimt идэвхгүй байна</strong>Захиалгын НӨАТ-ын баримт үүсэхгүй. Регистрийн дугаар, дүүргийн кодоо оруулж идэвхжүүлнэ үү.</p>
      <a class="q-link self-center" href="{base}/ebarimt">Тохируулах<ArrowRight aria-hidden="true" /></a>
    </div>
  {/if}

  {#if $insightsQuery.error}
    <div class="q-notice q-notice--danger">
      <TriangleAlert size={20} strokeWidth={1.75} aria-hidden="true" />
      <p><strong>Мэдээлэл ачаалж чадсангүй</strong>{$insightsQuery.error.message}</p>
    </div>
  {/if}

  <div class="grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-6">
    {#if !o}
      {#each Array(4) as _}<div class="q-card q-stat"><span class="q-skel w-1/3"></span><span class="q-skel h-9 w-2/3"></span><span class="q-skel w-1/2"></span></div>{/each}
    {:else}
      <StatCard label="Орлого" icon={Wallet} value={formatPrice(o.total_revenue)} delta={o.revenue_growth_percentage} compareLabel={period.compare} />
      <StatCard label="Захиалга" icon={ShoppingBag} value={formatNumber(o.total_orders)} delta={o.order_growth_percentage} compareLabel={period.compare} />
      <StatCard label="Дундаж захиалга" icon={ReceiptText} value={formatPrice(Math.round(o.average_order_value))} delta={aovGrowth} compareLabel={period.compare} />
      {#if isAdmin && insights && "total_restaurants" in insights}
        <StatCard label="Ресторан" icon={Store} value={formatNumber(insights.total_restaurants)} note="Платформд бүртгэлтэй" />
      {:else}
        <StatCard
          label="Сул ширээ"
          icon={Armchair}
          value={tables.length ? `${free} / ${tables.length}` : "–"}
          note={tables.length
            ? `Одоо ${tables.filter((t) => t.status === TableStatus.Occupied).length} эзлэгдсэн, ${tables.filter((t) => t.status === TableStatus.Reserved).length} захиалгатай`
            : "Ширээ бүртгэгдээгүй"}
        />
      {/if}
    {/if}
  </div>

  <div class="flex flex-wrap items-stretch gap-6">
    <div class="flex min-w-0 flex-[2_1_560px] flex-col">
      <section class="q-card flex-1">
        <div class="q-card__head">
          <div><h2 class="q-card__title">Борлуулалт</h2><p class="q-card__meta">{rangeText} · өдрөөр</p></div>
          <a class="q-link" href="{base}/report">Тайлан харах<ArrowRight aria-hidden="true" /></a>
        </div>
        <div class="q-card__body">
          {#if !o}
            <span class="q-skel h-[260px] rounded-lg"></span>
          {:else if !insights?.time_series_data?.length}
            <p class="py-16 text-center text-ink-muted">Энэ хугацаанд борлуулалт бүртгэгдээгүй байна.</p>
          {:else}
            <div class="mb-5 flex flex-wrap items-baseline gap-x-4 gap-y-2">
              <span class="num text-[28px] leading-[34px] font-bold tracking-[-0.02em]">{formatPrice(o.total_revenue)}</span>
            </div>
            <RevenueBars data={insights.time_series_data} />
          {/if}
        </div>
      </section>
    </div>
    {#if !isAdmin}
      <div class="flex min-w-0 flex-[1_1_320px] flex-col"><ActiveOrders /></div>
    {/if}
  </div>

  <div class="grid grid-cols-[repeat(auto-fit,minmax(min(420px,100%),1fr))] gap-6">
    <section class="q-card">
      <div class="q-card__head">
        <div><h2 class="q-card__title">Шилдэг хоолнууд</h2><p class="q-card__meta">{period.meta} захиалгын тоогоор</p></div>
        {#if !isAdmin}<a class="q-link" href="{base}/menu">Цэс<ArrowRight aria-hidden="true" /></a>{/if}
      </div>
      <div class="q-card__body">
        {#if !o}
          {#each Array(5) as _}<div class="mb-4 flex items-center gap-3"><span class="q-skel h-11 w-11 rounded-lg"></span><span class="q-skel flex-1"></span></div>{/each}
        {:else if topItems.length === 0}
          <p class="py-6 text-center text-ink-muted">Энэ хугацаанд захиалга алга.</p>
        {:else}
          <div class="grid gap-4">
            {#each topItems as item}
              <div class="grid grid-cols-[44px_minmax(0,1fr)] items-center gap-3">
                <Thumb name={item.item_name} src={item.item_image} />
                <div class="min-w-0">
                  <div class="flex justify-between gap-2">
                    <b class="truncate">{item.item_name}{#if isAdmin}<span class="ml-2 text-[13px] font-medium text-ink-muted">{item.restaurant_name}</span>{/if}</b>
                    <span class="num text-[13px] text-ink-muted">{formatNumber(item.total_orders)} порц</span>
                  </div>
                  <div class="mt-2 h-1.5 rounded-full bg-sunken"><div class="h-1.5 rounded-full bg-chart-primary" style="width: {(item.total_orders / topMax) * 100}%"></div></div>
                </div>
              </div>
            {/each}
          </div>
        {/if}
      </div>
    </section>

    {#if isAdmin}
      <section class="q-card">
        <div class="q-card__head">
          <div><h2 class="q-card__title">Шилдэг ресторанууд</h2><p class="q-card__meta">{period.meta} орлогоор</p></div>
          <a class="q-link" href="{base}/restaurants">Ресторанууд<ArrowRight aria-hidden="true" /></a>
        </div>
        <div class="q-card__body">
          {#if rankings.length === 0}
            <p class="py-6 text-center text-ink-muted">Энэ хугацаанд захиалга алга.</p>
          {:else}
            <div class="grid gap-4">
              {#each rankings as r}
                <div class="grid grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-3">
                  <Thumb name={r.restaurant_name} src={r.restaurant_logo} />
                  <div class="min-w-0">
                    <div class="flex justify-between gap-2"><b class="truncate">{r.restaurant_name}</b><span class="num text-[13px] text-ink-muted">{formatNumber(r.total_orders)} захиалга</span></div>
                    <div class="mt-2 h-1.5 rounded-full bg-sunken"><div class="h-1.5 rounded-full bg-chart-primary" style="width: {Math.min(100, r.revenue_percentage)}%"></div></div>
                  </div>
                  <b class="num min-w-[88px] text-right">{formatPrice(r.total_revenue)}</b>
                </div>
              {/each}
            </div>
          {/if}
        </div>
      </section>
    {:else}
      <HallNow {tables} loading={$tablesQuery.isLoading} />
    {/if}
  </div>
</div>
