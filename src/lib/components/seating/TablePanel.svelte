<script lang="ts">
  // Selected-table side panel (design/screens/tables.html). QR + print logic moved from QrCodeModal.
  import { createEventDispatcher } from "svelte";
  import Badge from "$lib/components/ui/badge/Badge.svelte";
  import Button from "$lib/components/ui/button/Button.svelte";
  import { TableStatus, type SeatingTable } from "$lib/types/seating";

  export let table: SeatingTable;
  export let restaurantId: string;

  const dispatch = createEventDispatcher<{ edit: SeatingTable; remove: SeatingTable }>();
  const STATUS = {
    [TableStatus.Available]: { label: "Сул", tone: "success" },
    [TableStatus.Occupied]: { label: "Эзлэгдсэн", tone: "brand" },
    [TableStatus.Reserved]: { label: "Захиалгатай", tone: "warning" },
  } as const;

  let iframe: HTMLIFrameElement;

  $: status = STATUS[table.status] ?? STATUS[TableStatus.Available];
  $: menuUrl = `https://qpick.mn/restaurant/${restaurantId}?table=${table.id}`;
  $: qrUrl = `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(menuUrl)}&size=400x400`;

  function print() {
    iframe.srcdoc = `<html><head><title>Ширээ ${table.table_number}</title><style>@page{size:3in 3in;margin:.1in}body{display:flex;flex-direction:column;justify-content:center;align-items:center;height:100%;margin:0;font-family:sans-serif}img{max-width:80%;max-height:80%}p{margin-top:.2in;font-size:14px;font-weight:bold}</style></head><body><img src="${qrUrl}" alt="" /><p>Ширээ ${table.table_number}</p></body></html>`;
    iframe.onload = () => setTimeout(() => { iframe.contentWindow?.focus(); iframe.contentWindow?.print(); }, 100);
  }
</script>

<section class="q-card self-start" style="flex: 1 1 300px; min-width: 0;">
  <div class="q-card__head">
    <div>
      <h2 class="q-card__title" style="font-size: 20px; line-height: 28px;">Ширээ {table.table_number}</h2>
      <p class="q-card__meta">{table.seat_capacity} суудал</p>
    </div>
    <Badge tone={status.tone}>{status.label}</Badge>
  </div>
  <div class="q-card__body grid gap-5">
    <div class="rounded-md border border-line bg-surface p-5">
      <img class="mx-auto aspect-square w-full max-w-[200px]" src={qrUrl} alt="Ширээ {table.table_number}-ийн QR код" />
      <p class="q-help mt-3 text-center">Хэрэглэгч уншуулж ширээнээсээ захиална</p>
    </div>
    <div class="flex flex-wrap gap-3">
      <a class="q-btn q-btn--secondary" href={qrUrl} target="_blank" rel="noopener">QR татах</a>
      <Button variant="secondary" on:click={print}>Хэвлэх</Button>
    </div>
    <div class="flex gap-2 border-t border-line pt-4">
      <Button variant="ghost" size="sm" on:click={() => dispatch("edit", table)}>Засах</Button>
      <Button variant="danger-ghost" size="sm" on:click={() => dispatch("remove", table)}>Устгах</Button>
    </div>
  </div>
</section>

<iframe bind:this={iframe} class="hidden" title="QR хэвлэх"></iframe>
