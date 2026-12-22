<script lang="ts">
  import { ChevronLeft, ChevronRight } from "@lucide/svelte";
  import { generatePageNumbers } from "$lib/utils/pagination";

  export let currentPage: number;
  export let totalPages: number;
  export let onPageChange: (page: number) => void;
  export let totalItems: number;
  export let page_size: number;

  $: pages = generatePageNumbers(currentPage, totalPages);
  $: first = totalItems === 0 ? 0 : (currentPage - 1) * page_size + 1;
  $: last = Math.min(currentPage * page_size, totalItems);

  function goToPage(page: number) {
    if (page >= 1 && page <= totalPages && page !== currentPage) onPageChange(page);
  }
</script>

<div class="q-pager">
  <span class="num">{first}–{last} / нийт {totalItems}</span>
  {#if totalPages > 1}
    <nav aria-label="Хуудас">
      <button type="button" aria-label="Өмнөх" disabled={currentPage === 1} on:click={() => goToPage(currentPage - 1)}>
        <ChevronLeft strokeWidth={1.75} />
      </button>
      {#if pages[0] > 1}
        <button type="button" on:click={() => goToPage(1)}>1</button>
        {#if pages[0] > 2}<span class="self-center px-1">…</span>{/if}
      {/if}
      {#each pages as page (page)}
        <button type="button" aria-current={page === currentPage ? "page" : undefined} on:click={() => goToPage(page)}>
          {page}
        </button>
      {/each}
      {#if pages[pages.length - 1] < totalPages}
        {#if pages[pages.length - 1] < totalPages - 1}<span class="self-center px-1">…</span>{/if}
        <button type="button" on:click={() => goToPage(totalPages)}>{totalPages}</button>
      {/if}
      <button type="button" aria-label="Дараах" disabled={currentPage === totalPages} on:click={() => goToPage(currentPage + 1)}>
        <ChevronRight strokeWidth={1.75} />
      </button>
    </nav>
  {/if}
</div>
