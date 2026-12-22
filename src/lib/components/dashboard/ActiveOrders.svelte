<script lang="ts">
  import { base } from "$app/paths";
  import { ArrowRight } from "@lucide/svelte";
  import { createGetOrdersQuery } from "$lib/queries/order-queries";
  import { OrderStatus, OrderType, type Order } from "$lib/types/order";
  import { getStatusLabel, getStatusColor } from "$lib/utils/orders";
  import { formatPrice, formatTime } from "$lib/utils/formatters";

  // shortcut: filters the newest 30 orders client-side; switch to a status__in filter if the API gets one.
  const ordersQuery = createGetOrdersQuery({ page_size: 30 });
  // The order API hides PENDING (unpaid) orders, so paid orders start at PREPARING.
  const ACTIVE = [OrderStatus.PREPARING, OrderStatus.READY, OrderStatus.IN_BOX];
  $: active = ($ordersQuery.data?.results ?? []).filter((o) => ACTIVE.includes(o.order_status));

  function where(o: Order) {
    if (o.order_type === OrderType.TAKE_OUT) return ["Авч явах", o.box?.box_number].filter(Boolean).join(" · ");
    return o.table ? `Ширээ ${o.table.table_number}` : "Газар дээр";
  }
  function age(o: Order) {
    const min = Math.floor((Date.now() - +new Date(o.created_at)) / 60000);
    return min < 60 ? `${Math.max(min, 0)} мин` : formatTime(o.created_at);
  }
</script>

<section class="q-card flex-1">
  <div class="q-card__head">
    <div>
      <h2 class="q-card__title">Идэвхтэй захиалга {#if active.length}<span class="q-count ml-1.5 align-[2px]">{active.length}</span>{/if}</h2>
      <p class="q-card__meta">Шинэ, бэлтгэж буй, бэлэн</p>
    </div>
    <a class="q-link" href="{base}/orders">Бүгдийг харах<ArrowRight aria-hidden="true" /></a>
  </div>
  <div class="q-card__body">
    {#if $ordersQuery.isLoading}
      {#each Array(4) as _}<div class="py-3.5"><span class="q-skel w-3/4"></span><span class="q-skel mt-2 w-1/2"></span></div>{/each}
    {:else if active.length === 0}
      <p class="py-6 text-center text-ink-muted">Одоогоор идэвхтэй захиалга алга.</p>
    {:else}
      {#each active.slice(0, 5) as o, i}
        <div class="flex items-start gap-3 py-3.5" class:border-t={i > 0} class:border-line={i > 0}>
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2"><b>#{o.daily_order_code ?? o.id}</b><span class="text-[13px] text-ink-muted">{where(o)} · {age(o)}</span></div>
            <span class="q-table__sub mt-0.5 truncate">{o.items.map((it) => `${it.menu_item.name} ×${it.quantity}`).join(", ")}</span>
          </div>
          <div class="grid justify-items-end gap-1.5">
            <b class="num">{formatPrice(o.total_price)}</b>
            <span class="q-badge {getStatusColor(o.order_status)}">{getStatusLabel(o.order_status)}</span>
          </div>
        </div>
      {/each}
    {/if}
  </div>
</section>
