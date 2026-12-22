<script lang="ts">
  import Thumb from "$lib/components/ui/Thumb.svelte";
  import { Pencil, Star, DollarSign, Calendar } from "@lucide/svelte";
  import type { AdminRestaurantListItem } from "$lib/types/restaurant";
  import { goto } from "$app/navigation";
  import { base } from "$app/paths";
  import { Button } from "$lib/components/ui/button";
  import { Badge } from "$lib/components/ui/badge";

  export let restaurant: AdminRestaurantListItem;

  function handleRowClick() {
    goto(`${base}/restaurants/${restaurant.id}`);
  }

  function formatRevenue(revenue: number): string {
    return new Intl.NumberFormat('mn-MN').format(revenue) + '₮';
  }

  function getSubscriptionStatusColor(status: string | undefined): string {
    if (!status) return 'bg-sunken text-ink';
    switch (status.toLowerCase()) {
      case 'active':
        return 'bg-success-soft text-success';
      case 'expired':
      case 'canceled':
        return 'bg-danger-soft text-danger';
      case 'trial':
        return 'bg-info-soft text-info';
      case 'past_due':
        return 'bg-warning-soft text-warning';
      default:
        return 'bg-sunken text-ink';
    }
  }

  function getSubscriptionStatusLabel(status: string | undefined): string {
    if (!status) return 'Тодорхойгүй';
    switch (status.toLowerCase()) {
      case 'active':
        return 'Идэвхтэй';
      case 'expired':
        return 'Дууссан';
      case 'canceled':
        return 'Цуцлагдсан';
      case 'trial':
        return 'Туршилт';
      case 'past_due':
        return 'Хэтэрсэн';
      default:
        return status;
    }
  }
</script>

<tr
  class="border-t hover:bg-hover cursor-pointer"
  on:click={handleRowClick}
  on:keydown={(e) =>
    e.key === "Enter" && goto(`${base}/restaurants/${restaurant.id}`)}
  role="button"
  tabindex="0"
>
  <!-- Restaurant Name with Highlights -->
  <td class="p-3 font-medium">
    <div class="flex items-center gap-2">
      <span>{restaurant.name}</span>
      {#if restaurant.highlights && restaurant.highlights.length > 0}
        <div class="flex gap-1">
          {#each restaurant.highlights.slice(0, 2) as highlight}
            <Badge variant="outline" class_="text-[13px]" style="color: {highlight.color}; border-color: {highlight.color};">
              {highlight.display_name}
            </Badge>
          {/each}
        </div>
      {/if}
    </div>
  </td>

  <!-- Logo -->
  <td class="p-3">
    <Thumb name={restaurant.name} src={restaurant.logo} />
  </td>

  <!-- Revenue -->
  <td class="p-3">
    <div class="flex items-center gap-1">
      <DollarSign class="h-4 w-4 text-success" />
      <span class="text-sm font-medium text-success">{formatRevenue(restaurant.total_revenue)}</span>
    </div>
  </td>

  <!-- Rating -->
  <td class="p-3">
    <div class="flex items-center gap-1">
      <Star class="h-4 w-4 text-warning fill-current" />
      <span class="text-sm">{restaurant.average_rating?.toFixed(1) || 'Байхгүй'}</span>
    </div>
  </td>

  <!-- Subscription -->
  <td class="p-3">
    <div class="space-y-1">
      <div class="flex items-center gap-1">
        <span class="inline-flex items-center px-2 py-1 rounded-full text-[13px] font-medium {getSubscriptionStatusColor(restaurant.subscription?.status)}">
          {getSubscriptionStatusLabel(restaurant.subscription?.status)}
        </span>
      </div>
      <div class="text-[13px] text-ink-muted">
        {restaurant.subscription?.plan_name || 'Байхгүй'}
      </div>
      <div class="flex items-center gap-1 text-[13px] text-ink-muted">
        <Calendar class="h-3 w-3" />
        {restaurant.subscription?.days_until_expiry || 0} өдөр үлдсэн
      </div>
    </div>
  </td>

  <!-- Created Date -->
  <td class="p-3 text-sm text-ink-muted">
    {new Date(restaurant.created_at).toLocaleDateString("mn-MN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })}
  </td>
  <td class="p-3 text-center">
    <div
      on:click|stopPropagation
      on:keydown={(e) => e.key === "Enter" && e.stopPropagation()}
      role="button"
      tabindex="0"
    >
      <a href="{base}/restaurants/{restaurant.id}/edit">
        <Button variant="tertiary" size="sm" class="flex items-center gap-2">
          <Pencil class="h-4 w-4" />
          <span>Засах</span>
        </Button>
      </a>
    </div>
  </td>
</tr>
