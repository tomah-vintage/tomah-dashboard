<script lang="ts">
  // q-ftable: design/system/COMPONENTS.md "Floor-plan table".
  import { TableShape, TableStatus, type SeatingTable } from '$lib/types/seating';

  export let table: SeatingTable;
  export let selected = false;

  // shortcut: API has no open bill or reservation time per table, so occupied/reserved show the status word; add when the table endpoint returns them.
  $: detail =
    table.status === TableStatus.Occupied ? 'Эзлэгдсэн'
    : table.status === TableStatus.Reserved ? 'Захиалгатай'
    : `Сул · ${table.seat_capacity}`;
  $: round = table.shape === TableShape.Circle || table.shape === TableShape.Oval;
</script>

<button
  type="button"
  class="q-ftable"
  class:q-ftable--round={round}
  class:q-ftable--wide={!round && table.seat_capacity >= 6}
  class:q-ftable--occupied={table.status === TableStatus.Occupied}
  class:q-ftable--reserved={table.status === TableStatus.Reserved}
  aria-selected={selected}
  aria-label="Ширээ {table.table_number}, {detail}"
  on:click
  on:keydown
>
  <b>{table.table_number}</b><span>{detail}</span>
</button>
