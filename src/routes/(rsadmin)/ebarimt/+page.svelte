<script lang="ts">
  import EbarimtSettings from "$lib/components/ebarimt/EbarimtSettings.svelte";
  import { sessionStore } from "$lib/stores/sessionStore";

  const restaurantId = $derived($sessionStore.user?.restaurant?.id);
</script>

<svelte:head>
  <title>E-barimt | Qpick</title>
</svelte:head>

{#if restaurantId}
  {#key restaurantId}<EbarimtSettings restaurantId={String(restaurantId)} />{/key}
{:else}
  <div class="q-notice q-notice--danger" role="alert">
    <p><strong>Рестораны мэдээлэл олдсонгүй</strong>Дахин нэвтэрч орно уу.</p>
  </div>
{/if}
