<script lang="ts">
  import { Search } from "@lucide/svelte";

  export let placeholder = "Хайх";
  export let value = "";
  export let disabled = false;
  /** Width only; height comes from q-input. */
  export let size: 'sm' | 'md' | 'lg' = 'md';

  const widths = { sm: 'w-48', md: 'w-64', lg: 'w-80' };
</script>

<div class="q-affix q-affix--start q-toolbar__search {widths[size]}">
  <span class="q-affix__start"><Search strokeWidth={1.75} aria-hidden="true" /></span>
  <input type="search" class="q-input" {placeholder} aria-label={placeholder} {disabled} bind:value />
</div>
