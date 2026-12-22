<script lang="ts">
  // q-thumb: dish/brand image, or the first two letters on brand-soft when there is no image.
  import { initials } from "$lib/utils/formatters";

  export let name: string;
  export let src: string | null | undefined = undefined;
  export let size: "md" | "lg" = "md";
  let failed = false;
</script>

{#if src && !failed}
  <img class="q-thumb {size === 'lg' ? 'q-thumb--lg' : ''}" {src} alt="" on:error={() => (failed = true)} />
{:else}
  <span class="q-thumb {size === 'lg' ? 'q-thumb--lg' : ''}" aria-hidden="true">{initials(name)}</span>
{/if}
