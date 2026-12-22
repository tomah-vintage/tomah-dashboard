<script lang="ts">
  import RestaurantSettings from "$lib/components/restaurant-settings/RestaurantSettings.svelte";
  import { sessionStore } from "$lib/stores/sessionStore";

  const restaurantId = $derived($sessionStore.user?.restaurant?.id);
</script>

<svelte:head>
  <title>Тохиргоо | Qpick</title>
</svelte:head>

{#if restaurantId}
  {#key restaurantId}<RestaurantSettings restaurantId={String(restaurantId)} />{/key}
{:else}
  <div class="q-notice q-notice--danger" role="alert">
    <p><strong>Рестораны мэдээлэл олдсонгүй</strong>Дахин нэвтэрч орно уу.</p>
  </div>
{/if}
