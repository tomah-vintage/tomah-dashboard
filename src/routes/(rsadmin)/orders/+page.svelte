<script lang="ts">
  import { derived, writable } from "svelte/store";
  import { Download, Search, X, CircleAlert, ShoppingBag } from "@lucide/svelte";
  import toast from "svelte-french-toast";
  import { PageHeader } from "$lib/components/ui";
  import ConfirmDialog from "$lib/components/ui/ConfirmDialog.svelte";
  import { Badge } from "$lib/components/ui/badge";
  import { Pagination } from "$lib/components/ui/pagination";
  import { createGetOrdersQuery, createUpdateOrderStatusMutation } from "$lib/queries/order-queries";
  import { exportOrdersToCSV } from "$lib/utils/csv-export";
  import { formatDateTime, formatPrice, formatNumber } from "$lib/utils/formatters";
  import { getStatusLabel, getStatusTone, getOrderTypeLabel } from "$lib/utils/orders";
  import { DateRange, OrderStatus, OrderType, type Order, type OrderFilters } from "$lib/types/order";

  const PAGE_SIZE = 20;
  const tabs: (OrderStatus | "")[] = ["", OrderStatus.PREPARING, OrderStatus.READY, OrderStatus.IN_BOX, OrderStatus.DONE, OrderStatus.CANCELLED];
  const ranges: [DateRange | "", string][] = [
    [DateRange.TODAY, "Өнөөдөр"],
    [DateRange.YESTERDAY, "Өчигдөр"],
    [DateRange.LAST_7_DAYS, "7 хоног"],
    [DateRange.LAST_30_DAYS, "30 хоног"],
    [DateRange.THIS_MONTH, "Энэ сар"],
    [DateRange.LAST_MONTH, "Өмнөх сар"],
    ["", "Бүх хугацаа"],
  ];

  const filters = writable<OrderFilters>({ date_range: DateRange.TODAY, page: 1, page_size: PAGE_SIZE });
  const listQuery = createGetOrdersQuery(filters, 30_000);
  // shortcut: one count request per tab (no counts-by-status endpoint); fine for 6 tabs.
  const countQueries = tabs.map((status) =>
    createGetOrdersQuery(
      derived(filters, ({ date_range, order_type, phone }) => ({ date_range, order_type, phone, order_status: status || undefined, page_size: 1 })),
      60_000,
    ),
  );
  const counts = derived(countQueries, (qs) => qs.map((q) => q.data?.count));
  const updateStatus = createUpdateOrderStatusMutation();

  function setFilter(patch: Partial<OrderFilters>) {
    filters.update((f) => ({ ...f, ...patch, page: patch.page ?? 1 }));
  }

  let search = "";
  let searchTimer: ReturnType<typeof setTimeout>;
  function onSearch() {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => setFilter({ phone: search.trim() || undefined }), 300);
  }

  // Mirrors Order.get_valid_transitions; READY → IN_BOX is done by the container app.
  function nextStep(o: Order): { to: OrderStatus; label: string } | null {
    if (o.order_status === OrderStatus.PREPARING)
      return o.order_type === OrderType.TAKE_OUT ? { to: OrderStatus.READY, label: "Бэлэн болгох" } : { to: OrderStatus.DONE, label: "Хүлээлгэн өгөх" };
    if (o.order_status === OrderStatus.IN_BOX) return { to: OrderStatus.DONE, label: "Хүлээлгэн өгөх" };
    return null;
  }
  const cancellable = (o: Order) => [OrderStatus.PREPARING, OrderStatus.READY, OrderStatus.IN_BOX].includes(o.order_status);

  function move(o: Order, to: OrderStatus, done?: () => void) {
    $updateStatus.mutate(
      { id: String(o.id), status: to },
      {
        onSuccess: () => {
          toast.success(`#${o.daily_order_code ?? o.id} · ${getStatusLabel(to)}`);
          done?.();
        },
        onError: (e) => toast.error(e.message || "Төлөв солиход алдаа гарлаа"),
      },
    );
  }

  let cancelTarget: Order | null = null;
  let cancelOpen = false;

  function items(o: Order) {
    const list = o.items.map((i) => `${i.menu_item.name} ×${i.quantity}`).join(", ");
    const fee = parseFloat(o.container_fee ?? "0");
    return fee > 0 ? `${list} · сав ${formatPrice(fee)}` : list;
  }
  const customer = (o: Order) => (typeof o.user === "object" && o.user ? o.user : null);

  $: orders = $listQuery.data?.results ?? [];
  $: totalCount = $listQuery.data?.count ?? 0;
</script>

<svelte:head>
  <title>Захиалгууд | Tomah</title>
</svelte:head>

<div class="flex flex-col gap-6">
  <PageHeader title="Захиалгууд" description="Ирж буй захиалгыг хянаж, төлөвийг нь дараагийн шат руу шилжүүлнэ.">
    <span class="inline-flex items-center gap-2 text-ink-muted" style="font-size: 13px">
      <span class="h-2 w-2 rounded-full bg-success" aria-hidden="true"></span>Шууд шинэчлэгдэж байна
    </span>
    <button class="q-btn q-btn--secondary" type="button" disabled={!orders.length} on:click={() => exportOrdersToCSV(orders)}>
      <Download strokeWidth={1.75} aria-hidden="true" />Экспортлох
    </button>
  </PageHeader>

  {#if $listQuery.error}
    <div class="q-notice q-notice--danger" role="alert">
      <CircleAlert size={20} strokeWidth={1.75} aria-hidden="true" />
      <p><strong>Захиалга ачаалж чадсангүй</strong>{$listQuery.error.message}</p>
    </div>
  {/if}

  <section class="q-card overflow-hidden">
    <div class="px-4 pt-4">
      <div class="q-tabs" role="tablist" aria-label="Төлөв">
        {#each tabs as status, i}
          <button role="tab" type="button" aria-selected={($filters.order_status ?? "") === status} on:click={() => setFilter({ order_status: status || undefined })}>
            {status ? getStatusLabel(status) : "Бүгд"}
            {#if $counts[i] !== undefined}<span class="q-count">{formatNumber($counts[i])}</span>{/if}
          </button>
        {/each}
      </div>
      <div class="q-toolbar py-4">
        <label class="q-toolbar__search relative">
          <span class="sr-only">Хайх</span>
          <Search size={20} strokeWidth={1.75} class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <input class="q-input pl-10" type="search" placeholder="Утасны дугаараар хайх" bind:value={search} on:input={onSearch} />
        </label>
        <select class="q-select" style="width: auto" aria-label="Хугацаа" value={$filters.date_range ?? ""} on:change={(e) => setFilter({ date_range: (e.currentTarget.value || undefined) as DateRange | undefined })}>
          {#each ranges as [value, label]}<option {value}>{label}</option>{/each}
        </select>
        <select class="q-select" style="width: auto" aria-label="Захиалгын төрөл" value={$filters.order_type ?? ""} on:change={(e) => setFilter({ order_type: (e.currentTarget.value || undefined) as OrderType | undefined })}>
          <option value="">Бүх төрөл</option>
          <option value={OrderType.DINE_IN}>{getOrderTypeLabel(OrderType.DINE_IN)}</option>
          <option value={OrderType.TAKE_OUT}>{getOrderTypeLabel(OrderType.TAKE_OUT)}</option>
        </select>
      </div>
    </div>

    {#if !$listQuery.isLoading && !orders.length}
      <div class="q-empty">
        <div class="q-empty__icon"><ShoppingBag strokeWidth={1.75} aria-hidden="true" /></div>
        <h3>Захиалга алга</h3>
        <p>Сонгосон шүүлтүүрт тохирох захиалга алга. Хугацаа эсвэл төлвөө солиод үзнэ үү.</p>
      </div>
    {:else}
      <div class="q-tablewrap">
        <table class="q-table">
          <thead>
            <tr><th>Захиалга</th><th>Зүйлс</th><th>Хэрэглэгч</th><th>Төрөл, байршил</th><th class="num">Дүн</th><th>Төлөв</th><th><span class="sr-only">Үйлдэл</span></th></tr>
          </thead>
          <tbody>
            {#if $listQuery.isLoading}
              {#each Array(7) as _}
                <tr>{#each Array(7) as _}<td><span class="q-skel"></span></td>{/each}</tr>
              {/each}
            {:else}
              {#each orders as o (o.id)}
                {@const step = nextStep(o)}
                {@const c = customer(o)}
                <tr>
                  <td><b>#{o.daily_order_code ?? o.id}</b><span class="q-table__sub num">{formatDateTime(o.created_at)}</span></td>
                  <td style="max-width: 280px">{items(o)}</td>
                  <td><b>{c?.first_name || "Зочин"}</b><span class="q-table__sub num">{c?.phone || "Утасгүй"}</span></td>
                  <td>
                    <Badge plain>{getOrderTypeLabel(o.order_type)}</Badge>
                    <span class="q-table__sub">{o.table ? `Ширээ ${o.table.table_number}` : (o.box?.box_number ?? "—")}</span>
                  </td>
                  <td class="num"><b>{formatPrice(o.total_price)}</b></td>
                  <td><Badge tone={getStatusTone(o.order_status)}>{getStatusLabel(o.order_status)}</Badge></td>
                  <td>
                    <div class="flex items-center justify-end gap-2">
                      {#if step}
                        <button class="q-btn q-btn--secondary q-btn--sm" type="button" disabled={$updateStatus.isPending} on:click={() => move(o, step.to)}>{step.label}</button>
                      {/if}
                      {#if cancellable(o)}
                        <button
                          class="q-btn q-btn--danger-ghost q-btn--icon q-btn--sm"
                          type="button"
                          aria-label="Цуцлах"
                          title="Цуцлах"
                          on:click={() => { cancelTarget = o; cancelOpen = true; }}
                        ><X strokeWidth={1.75} /></button>
                      {/if}
                    </div>
                  </td>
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

<ConfirmDialog
  bind:open={cancelOpen}
  title="Захиалга цуцлах уу?"
  description={cancelTarget ? `#${cancelTarget.daily_order_code ?? cancelTarget.id} захиалгыг цуцална. Энэ үйлдлийг буцаах боломжгүй.` : ""}
  confirmText="Цуцлах"
  cancelText="Болих"
  loading={$updateStatus.isPending}
  onConfirm={() => cancelTarget && move(cancelTarget, OrderStatus.CANCELLED, () => (cancelOpen = false))}
/>
