<script lang="ts">
  import { getContext } from "svelte";
  
  const context = getContext('select') || {};
  const { isOpen } = context;
</script>

{#if $isOpen}
  <div class="absolute z-50 mt-1 w-full rounded-md border border-line bg-surface shadow-[var(--shadow-pop)]">
    <div class="max-h-60 overflow-auto rounded-md py-1">
      <slot />
    </div>
  </div>
{/if}