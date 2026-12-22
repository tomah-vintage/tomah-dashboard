<script lang="ts">
  import { Clock, ShoppingCart, TrendingUp, DollarSign } from "@lucide/svelte";
  import { formatRevenue } from "$lib/utils/restaurant-detail";
  import type { AdminRestaurantDetail } from "$lib/types/restaurant";

  export let restaurant: AdminRestaurantDetail;
</script>

<div class="lg:col-span-2 bg-surface rounded-lg border border-line p-6">
  <h2 class="text-xl font-semibold mb-4 text-ink">Захиалгын дэлгэрэнгүй</h2>
  <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
    <div class="text-center p-4 bg-sunken rounded-lg border border-line">
      <Clock class="w-6 h-6 text-ink-muted mx-auto mb-2" />
      <p class="text-2xl font-bold text-ink">{restaurant.insights.orders.pending_orders}</p>
      <p class="text-sm text-ink-muted">Хүлээгдэж буй</p>
    </div>
    <div class="text-center p-4 bg-sunken rounded-lg border border-line">
      <ShoppingCart class="w-6 h-6 text-ink-muted mx-auto mb-2" />
      <p class="text-2xl font-bold text-ink">{restaurant.insights.orders.completed_orders}</p>
      <p class="text-sm text-ink-muted">Дууссан</p>
    </div>
    <div class="text-center p-4 bg-sunken rounded-lg border border-line">
      <TrendingUp class="w-6 h-6 text-ink-muted mx-auto mb-2" />
      <p class="text-2xl font-bold text-ink">{restaurant.insights.orders.cancelled_orders}</p>
      <p class="text-sm text-ink-muted">Цуцлагдсан</p>
    </div>
    <div class="text-center p-4 bg-sunken rounded-lg border border-line">
      <DollarSign class="w-6 h-6 text-ink-muted mx-auto mb-2" />
      <p class="text-xl font-bold text-ink">{formatRevenue(restaurant.insights.orders.average_order_value)}</p>
      <p class="text-sm text-ink-muted">Дундаж дүн</p>
    </div>
  </div>
</div>
