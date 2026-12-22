<script lang="ts">
  import { DollarSign, Star, Menu } from "@lucide/svelte";
  import { formatRevenue } from "$lib/utils/restaurant-detail";
  import type { AdminRestaurantDetail } from "$lib/types/restaurant";

  export let restaurant: AdminRestaurantDetail;
</script>

<div class="space-y-4">
  <!-- Total Revenue Card -->
  <div class="bg-surface rounded-lg border border-line p-5">
    <div class="flex items-center justify-between mb-2">
      <p class="text-sm font-medium text-ink-muted">Нийт орлого</p>
      <DollarSign class="w-6 h-6 text-ink-subtle" />
    </div>
    <p class="text-3xl font-bold text-ink">{formatRevenue(restaurant.insights.orders.total_revenue)}</p>
    <p class="text-[13px] text-ink-muted mt-1">{restaurant.insights.orders.total_orders} захиалга</p>
  </div>

  <!-- Rating Card -->
  <div class="bg-surface rounded-lg border border-line p-5">
    <div class="flex items-center justify-between mb-2">
      <p class="text-sm font-medium text-ink-muted">Дундаж үнэлгээ</p>
      <Star class="w-6 h-6 text-ink-subtle" />
    </div>
    <p class="text-3xl font-bold text-ink">{restaurant.insights.reviews.average_rating.toFixed(1)}</p>
    <p class="text-[13px] text-ink-muted mt-1">{restaurant.insights.reviews.total_reviews} үнэлгээ</p>
  </div>

  <!-- Menu Items Card -->
  <div class="bg-surface rounded-lg border border-line p-5">
    <div class="flex items-center justify-between mb-2">
      <p class="text-sm font-medium text-ink-muted">Меню зүйл</p>
      <Menu class="w-6 h-6 text-ink-subtle" />
    </div>
    <p class="text-3xl font-bold text-ink">{restaurant.insights.menu_items_count}</p>
    <p class="text-[13px] text-ink-muted mt-1">{restaurant.insights.tables_count} ширээ</p>
  </div>
</div>
