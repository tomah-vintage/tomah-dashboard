<script lang="ts">
  // Floor plan on a dot grid. Tables drag only in edit mode (design/system/COMPONENTS.md "Floor-plan table").
  import { seatingStore } from "$lib/stores/seating-store";
  import Table from "./Table.svelte";
  import { createEventDispatcher } from "svelte";
  import type { SeatingTable } from "$lib/types/seating";

  const dispatch = createEventDispatcher<{
    tableMoveEnd: { tableId: string; x: number; y: number };
    select: SeatingTable;
  }>();

  export let tables: SeatingTable[];
  export let editMode = false;
  export let selectedId: string | null = null;

  let plane: HTMLDivElement;
  let draggedId: string | null = null;
  let moved = false;
  let offset = { x: 0, y: 0 };

  $: width = Math.max(700, ...tables.map((t) => t.x + 200));
  $: height = Math.max(540, ...tables.map((t) => t.y + 140));

  function point(e: MouseEvent | TouchEvent) {
    return "touches" in e ? e.touches[0] ?? e.changedTouches[0] : e;
  }

  function start(e: MouseEvent | TouchEvent, table: SeatingTable) {
    if (!editMode || ("button" in e && e.button !== 0)) return;
    const p = point(e);
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    offset = { x: p.clientX - r.left, y: p.clientY - r.top };
    draggedId = table.id;
    moved = false;
  }

  function move(e: MouseEvent | TouchEvent) {
    if (!draggedId) return;
    if ("touches" in e) e.preventDefault();
    const p = point(e);
    const r = plane.getBoundingClientRect();
    moved = true;
    seatingStore.moveTable(
      draggedId,
      Math.round(Math.max(0, p.clientX - r.left - offset.x)),
      Math.round(Math.max(0, p.clientY - r.top - offset.y)),
    );
  }

  function end() {
    if (!draggedId) return;
    const t = tables.find((t) => t.id === draggedId);
    if (t && moved) dispatch("tableMoveEnd", { tableId: t.id, x: t.x, y: t.y });
    draggedId = null;
  }

  function nudge(e: KeyboardEvent, t: SeatingTable) {
    if (!editMode) return;
    const d: Record<string, [number, number]> = { ArrowUp: [0, -10], ArrowDown: [0, 10], ArrowLeft: [-10, 0], ArrowRight: [10, 0] };
    const step = d[e.key];
    if (!step) return;
    e.preventDefault();
    const x = Math.max(0, t.x + step[0]);
    const y = Math.max(0, t.y + step[1]);
    seatingStore.moveTable(t.id, x, y);
    dispatch("tableMoveEnd", { tableId: t.id, x, y });
  }
</script>

<svelte:window on:mousemove={move} on:mouseup={end} on:touchmove|nonpassive={move} on:touchend={end} />

<div class="overflow-x-auto">
  <div
    bind:this={plane}
    class="relative mx-6 mb-6 select-none rounded-md border border-line bg-bg"
    style="width: {width}px; height: {height}px; background-image: radial-gradient(var(--border-strong) 1px, transparent 1.2px); background-size: 24px 24px;"
  >
    {#each tables as table (table.id)}
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <div
        class="absolute"
        class:cursor-move={editMode}
        style="left: {table.x}px; top: {table.y}px; z-index: {draggedId === table.id ? 20 : 10};"
        on:mousedown={(e) => start(e, table)}
        on:touchstart={(e) => start(e, table)}
      >
        <Table
          {table}
          selected={selectedId === table.id}
          on:click={() => dispatch("select", table)}
          on:keydown={(e) => nudge(e, table)}
        />
      </div>
    {/each}
  </div>
</div>
