<script lang="ts">
  import { ImageOff } from "@lucide/svelte";
  export let imageUrl: string | undefined;
</script>

<div class="w-full h-48 bg-sunken flex items-center justify-center rounded-md overflow-hidden">
  {#if imageUrl}
    <img src={imageUrl} alt="Menu Item" class="w-full h-full object-cover" />
  {:else}
    <ImageOff class="size-8 text-ink-subtle" strokeWidth={1.75} aria-label="Зураг оруулаагүй" />
  {/if}
</div>
