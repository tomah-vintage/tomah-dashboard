<script lang="ts">
  import Thumb from "$lib/components/ui/Thumb.svelte";
  import type { SimpleRestaurant } from "$lib/types/restaurant-highlight";

  export let restaurant: SimpleRestaurant;
  export let showRating = true;
  export let showImage = true;
  export let size: 'sm' | 'md' | 'lg' = 'md';

  // Size configurations
  const sizeConfig = {
    sm: {
      container: 'p-2',
      image: 'w-8 h-8',
      name: 'text-[13px]',
      rating: 'text-[13px]'
    },
    md: {
      container: 'p-3',
      image: 'w-10 h-10',
      name: 'text-sm',
      rating: 'text-[13px]'
    },
    lg: {
      container: 'p-4',
      image: 'w-12 h-12',
      name: 'text-base',
      rating: 'text-sm'
    }
  };

  $: config = sizeConfig[size];
</script>

<div class="flex items-center {config.container} bg-surface rounded-lg border border-line">
  {#if showImage}
    <span class="mr-3"><Thumb name={restaurant.name} src={restaurant.restaurant_img_urls?.[0]} /></span>
  {/if}
  
  <div class="flex-1">
    <div class="font-medium text-ink {config.name}">{restaurant.name}</div>
    {#if showRating && restaurant.average_rating}
      <div class="text-ink-muted {config.rating}">
        Үнэлгээ: {restaurant.average_rating.toFixed(1)}
      </div>
    {/if}
  </div>
</div>