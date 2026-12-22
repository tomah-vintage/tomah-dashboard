<script lang="ts">
  import { base } from "$app/paths";
  import { goto } from "$app/navigation";
  import { ArrowRight } from "@lucide/svelte";
  import { TableStatus, type SeatingTable } from "$lib/types/seating";

  export let tables: SeatingTable[] = [];
  export let loading = false;

  $: sorted = [...tables].sort((a, b) => a.table_number.localeCompare(b.table_number, undefined, { numeric: true }));
  $: count = (s: TableStatus) => tables.filter((t) => t.status === s).length;

  // Bill total and reservation time per table are not in the table API yet, so occupied/reserved show the state word.
  const text = (t: SeatingTable) =>
    t.status === TableStatus.Occupied ? "Эзлэгдсэн" : t.status === TableStatus.Reserved ? "Захиалгатай" : `Сул · ${t.seat_capacity}`;
</script>

<section class="q-card">
  <div class="q-card__head">
    <div><h2 class="q-card__title">Танхим одоо</h2><p class="q-card__meta">Ширээний төлөв</p></div>
    <a class="q-link" href="{base}/seating">Ширээ<ArrowRight aria-hidden="true" /></a>
  </div>
  <div class="q-card__body">
    {#if loading}
      <div class="grid grid-cols-5 gap-3">{#each Array(10) as _}<span class="q-skel h-[76px] rounded-xl"></span>{/each}</div>
    {:else if tables.length === 0}
      <p class="py-6 text-center text-ink-muted">Ширээ бүртгэгдээгүй байна. <a class="q-link" href="{base}/seating">Ширээ нэмэх</a></p>
    {:else}
      <div class="grid grid-cols-[repeat(auto-fill,minmax(76px,1fr))] gap-3">
        {#each sorted as t (t.id)}
          <button
            type="button"
            class="q-ftable h-[76px] w-full"
            class:q-ftable--occupied={t.status === TableStatus.Occupied}
            class:q-ftable--reserved={t.status === TableStatus.Reserved}
            aria-label="Ширээ {t.table_number}, {text(t)}"
            on:click={() => goto(`${base}/seating`)}
          ><b class="text-lg leading-[22px]">{t.table_number}</b><span>{text(t)}</span></button>
        {/each}
      </div>
      <div class="mt-4 flex flex-wrap gap-2">
        <span class="q-badge q-badge--success">Сул {count(TableStatus.Available)}</span>
        <span class="q-badge q-badge--brand">Эзлэгдсэн {count(TableStatus.Occupied)}</span>
        <span class="q-badge q-badge--warning">Захиалгатай {count(TableStatus.Reserved)}</span>
      </div>
    {/if}
  </div>
</section>
