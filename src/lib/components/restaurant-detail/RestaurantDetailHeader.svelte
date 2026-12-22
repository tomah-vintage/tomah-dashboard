<script lang="ts">
  import Thumb from "$lib/components/ui/Thumb.svelte";
  import { MapPin } from "@lucide/svelte";
  import { Badge } from "$lib/components/ui/badge";
  import type { AdminRestaurantDetail } from "$lib/types/restaurant";

  export let restaurant: AdminRestaurantDetail;
</script>

<div class="bg-surface rounded-lg border border-line p-4 mb-6">
  <div class="flex items-center justify-between">
    <div class="flex items-center space-x-3">
      <Thumb name={restaurant.name} src={restaurant.logo} />
      <div>
        <h1 class="text-xl font-bold text-ink">{restaurant.name}</h1>
        <div class="flex items-center space-x-2 text-sm text-ink-muted">
          <MapPin class="w-3 h-3 text-ink-muted" />
          <span class="truncate max-w-md">{restaurant.address}</span>
        </div>
      </div>
    </div>
    {#if restaurant.highlights && restaurant.highlights.length > 0}
      <div class="flex gap-1">
        {#each restaurant.highlights.slice(0, 2) as highlight}
          <Badge variant="outline" class="text-[13px]" style="color: {highlight.color}; border-color: {highlight.color};">
            {highlight.display_name}
          </Badge>
        {/each}
      </div>
    {/if}
  </div>
</div>
