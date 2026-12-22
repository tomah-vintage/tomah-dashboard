<script lang="ts">
  import Modal from '$lib/components/ui/modal/Modal.svelte';
  import Button from '$lib/components/ui/button/Button.svelte';
  import { TableShape, type SeatingTable } from '$lib/types/seating';
  import { createEventDispatcher } from 'svelte';

  export let open = false;
  export let table: SeatingTable | null = null; // New prop for editing

  let shape: TableShape = TableShape.Rectangle;
  let seat_capacity = 4; // Changed from 'capacity' to 'seat_capacity'
  let table_number = '';

  // Pre-fill form if editing an existing table
  $: if (table) {
    shape = table.shape;
    seat_capacity = table.seat_capacity; // Changed from 'capacity' to 'seat_capacity'
    table_number = table.table_number;
  } else {
    // Reset form if adding a new table
    shape = TableShape.Rectangle;
    seat_capacity = 4; // Changed from 'capacity' to 'seat_capacity'
    table_number = '';
  }

  const dispatch = createEventDispatcher();

  function handleSave() {
    dispatch('save', { id: table?.id, shape, seat_capacity, table_number }); // Changed from 'capacity' to 'seat_capacity'
    closeModal();
  }

  function closeModal() {
    dispatch('close');
  }
</script>

<Modal isOpen={open} onClose={closeModal}>
  <h2 class="q-card__title mb-5 pr-10">{table ? 'Ширээ засах' : 'Ширээ нэмэх'}</h2>

  <form class="grid gap-4" on:submit|preventDefault={handleSave}>
    <label class="q-field">
      <span class="q-label">Ширээний дугаар</span>
      <input class="q-input" type="text" bind:value={table_number} placeholder="Жишээ нь: А1, 101" required />
    </label>

    <label class="q-field">
      <span class="q-label">Хэлбэр</span>
      <select class="q-select" bind:value={shape}>
        <option value={TableShape.Rectangle}>Тэгш өнцөгт</option>
        <option value={TableShape.Square}>Дөрвөлжин</option>
        <option value={TableShape.Circle}>Дугуй</option>
        <option value={TableShape.Oval}>Зууван</option>
      </select>
    </label>

    <label class="q-field">
      <span class="q-label">Суудлын тоо</span>
      <input class="q-input" type="number" bind:value={seat_capacity} min="1" required />
    </label>

    <div class="mt-2 flex justify-end gap-3">
      <Button type="button" variant="secondary" on:click={closeModal}>Болих</Button>
      <Button type="submit" variant="primary">Хадгалах</Button>
    </div>
  </form>
</Modal>
