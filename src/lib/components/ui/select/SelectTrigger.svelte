<script lang="ts">
  import { getContext } from "svelte";
  import { ChevronDown } from "@lucide/svelte";

  export let class_ = "";
  
  const context = getContext('select') || {};
  const { isOpen, toggleOpen } = context;
</script>

<button
  type="button"
  class="flex w-full items-center justify-between rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink hover:bg-hover focus:outline-none focus:ring-2 focus:ring-ink focus:border-ink {class_}"
  on:click={toggleOpen}
>
  <span class="block truncate">
    <slot />
  </span>
  <ChevronDown class="h-4 w-4 text-ink-subtle {$isOpen ? 'rotate-180' : ''} transition-transform" />
</button>