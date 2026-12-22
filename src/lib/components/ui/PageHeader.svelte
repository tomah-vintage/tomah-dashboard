<script lang="ts">
  // q-pagehead: design/system/COMPONENTS.md "Page header". Actions go in the default slot; one primary at most.
  import { ChevronRight } from "@lucide/svelte";
  import { base } from "$app/paths";

  export let title: string;
  export let description: string = "";
  export let crumbs: { label: string; href?: string }[] = [];
</script>

<header class="q-pagehead">
  <div class="min-w-0">
    {#if crumbs.length}
      <nav class="q-crumbs" aria-label="Зам">
        {#each crumbs as c, i}
          {#if c.href}<a href="{base}{c.href}">{c.label}</a>{:else}<span>{c.label}</span>{/if}
          {#if i < crumbs.length - 1}<ChevronRight aria-hidden="true" />{/if}
        {/each}
      </nav>
    {/if}
    <h1>{title}</h1>
    {#if description}<p>{description}</p>{/if}
  </div>
  {#if $$slots.default}
    <div class="q-pagehead__actions"><slot /></div>
  {/if}
</header>
