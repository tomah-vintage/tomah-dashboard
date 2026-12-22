<script lang="ts">
  import type { PageData } from "./$types";
  import toast from "svelte-french-toast";
  import { SeatingCanvas, TableEditorModal } from "$lib/components/seating";
  import TablePanel from "$lib/components/seating/TablePanel.svelte";
  import { PageHeader } from "$lib/components/ui";
  import Button from "$lib/components/ui/button/Button.svelte";
  import ConfirmDialog from "$lib/components/ui/ConfirmDialog.svelte";
  import { seatingStore } from "$lib/stores/seating-store";
  import { sessionStore } from "$lib/stores/sessionStore";
  import { TableStatus, type SeatingTable, type TableShape } from "$lib/types/seating";
  import {
    createGetTablesQuery,
    createAddTableMutation,
    createUpdateTableMutation,
    createDeleteTableMutation,
  } from "$lib/queries/seating-queries";

  export let data: PageData;

  const FILTERS = [
    { value: "all", label: "Бүгд" },
    { value: TableStatus.Available, label: "Сул" },
    { value: TableStatus.Occupied, label: "Эзлэгдсэн" },
    { value: TableStatus.Reserved, label: "Захиалгатай" },
  ];

  let filterStatus = "all";
  let editMode = false;
  let selectedId: string | null = null;
  let deleting: SeatingTable | null = null;

  const getTablesQuery = createGetTablesQuery(data.tables || []);
  const addTableMutation = createAddTableMutation();
  const updateTableMutation = createUpdateTableMutation();
  const deleteTableMutation = createDeleteTableMutation();

  if (data.tables && $seatingStore.tables.length === 0) seatingStore.setTables(data.tables);

  $: if ($getTablesQuery.data && JSON.stringify($getTablesQuery.data) !== JSON.stringify($seatingStore.tables)) {
    seatingStore.setTables($getTablesQuery.data);
  }

  $: tables = $seatingStore.tables;
  $: count = (v: string) => (v === "all" ? tables.length : tables.filter((t) => t.status === v).length);
  $: filtered = filterStatus === "all" ? tables : tables.filter((t) => t.status === filterStatus);
  $: selected = tables.find((t) => t.id === selectedId) ?? null;
  $: restaurantId = $sessionStore.user?.restaurant?.id;

  function openEditor(table: SeatingTable | null) {
    seatingStore.setEditingTable(table);
    seatingStore.toggleTableEditorModal(true);
  }

  function closeEditor() {
    seatingStore.toggleTableEditorModal(false);
    seatingStore.clearEditingTable();
  }

  async function handleSaveTable(
    event: CustomEvent<{ shape: TableShape; seat_capacity: number; id?: string; table_number: string }>,
  ) {
    const { shape, seat_capacity, id, table_number } = event.detail;
    if (!restaurantId) {
      toast.error("Рестораны мэдээлэл олдсонгүй. Дахин нэвтэрнэ үү.");
      return;
    }
    try {
      if (id && $seatingStore.editingTable) {
        await $updateTableMutation.mutateAsync({ ...$seatingStore.editingTable, shape, seat_capacity, table_number });
        toast.success("Ширээ хадгалагдлаа"); // update mutation stays silent because drags use it too
      } else {
        await $addTableMutation.mutateAsync({
          x: 48, y: 48, width: 100, height: 100,
          shape, seat_capacity, table_number,
          status: TableStatus.Available,
          restaurant: restaurantId.toString(),
        });
      }
    } catch {
      // mutation onError already toasts
    }
    closeEditor();
  }

  async function confirmDelete() {
    if (!deleting) return;
    try {
      await $deleteTableMutation.mutateAsync(deleting.id);
      if (selectedId === deleting.id) selectedId = null;
    } catch {
      // mutation onError already toasts
    }
    deleting = null;
  }

  async function handleTableMoveEnd(event: CustomEvent<{ tableId: string; x: number; y: number }>) {
    const { tableId, x, y } = event.detail;
    const table = tables.find((t) => t.id === tableId);
    if (!table) return;
    $updateTableMutation.mutate({ ...table, x: Math.round(x), y: Math.round(y) });
  }
</script>

<svelte:head>
  <title>Ширээ | Qpick</title>
</svelte:head>

<PageHeader title="Ширээ" description="Танхимын зураг, ширээ бүрийн төлөв, QR код.">
  <Button variant="secondary" aria-pressed={editMode} on:click={() => (editMode = !editMode)}>
    {editMode ? "Засварыг дуусгах" : "Засах горим"}
  </Button>
  <Button variant="primary" on:click={() => openEditor(null)}>Ширээ нэмэх</Button>
</PageHeader>

<div class="flex flex-wrap items-start gap-6">
  <section class="q-card" style="flex: 999 1 640px; min-width: 0;">
    <div class="q-card__head pb-5">
      <div>
        <h2 class="q-card__title">Танхим</h2>
        <p class="q-card__meta">
          {editMode ? "Ширээг чирж байрлуулна. Сумтай товчоор нарийн зөөнө." : "Ширээн дээр дарж дэлгэрэнгүйг харна"}
        </p>
      </div>
      <div class="q-seg" role="group" aria-label="Төлөвөөр шүүх">
        {#each FILTERS as f}
          <button type="button" aria-pressed={filterStatus === f.value} on:click={() => (filterStatus = f.value)}>
            {f.label} {count(f.value)}
          </button>
        {/each}
      </div>
    </div>

    {#if $getTablesQuery.isLoading && !tables.length}
      <div class="mx-6 mb-6 grid grid-cols-4 gap-6">
        {#each Array(8) as _}<div class="q-skel h-24"></div>{/each}
      </div>
    {:else if !tables.length}
      <div class="q-empty mx-6 mb-6">
        <h3>Ширээ бүртгэгдээгүй байна</h3>
        <p>Ширээ нэмээд танхимын зураг дээр байрлуулна.</p>
        <Button variant="secondary" on:click={() => openEditor(null)}>Ширээ нэмэх</Button>
      </div>
    {:else}
      <SeatingCanvas
        tables={filtered}
        {editMode}
        {selectedId}
        on:select={(e) => (selectedId = e.detail.id)}
        on:tableMoveEnd={handleTableMoveEnd}
      />
    {/if}
  </section>

  {#if selected}
    <TablePanel
      table={selected}
      restaurantId={restaurantId ? String(restaurantId) : ""}
      on:edit={(e) => openEditor(e.detail)}
      on:remove={(e) => (deleting = e.detail)}
    />
  {/if}
</div>

<TableEditorModal
  open={$seatingStore.showTableEditorModal}
  table={$seatingStore.editingTable}
  on:save={handleSaveTable}
  on:close={closeEditor}
/>

<ConfirmDialog
  open={!!deleting}
  title="Ширээ {deleting?.table_number ?? ''} устгах уу?"
  description="Энэ ширээний QR код ажиллахаа болино. Буцаах боломжгүй."
  confirmText="Устгах"
  cancelText="Болих"
  loading={$deleteTableMutation.isPending}
  onConfirm={confirmDelete}
  onCancel={() => (deleting = null)}
/>
