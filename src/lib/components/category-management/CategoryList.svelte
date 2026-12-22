<script lang="ts">
  import type { Category } from "$lib/types/category";
  import { Pencil, Trash2, GripVertical } from "@lucide/svelte";
  import { Button } from "$lib/components/ui/button";
  import ConfirmDialog from "$lib/components/ui/ConfirmDialog.svelte";
  import { createDeleteCategoryMutation, createReorderCategoriesMutation } from "$lib/queries/menu-queries";
  import { dndzone } from "svelte-dnd-action";
  import { createEventDispatcher } from "svelte";

  export let categories: Category[];
  // Reorder only makes sense on the full list, not a search result.
  export let dragDisabled = false;

  const dispatch = createEventDispatcher<{ edit: Category }>();
  const deleteMutation = createDeleteCategoryMutation();
  const reorderMutation = createReorderCategoriesMutation();

  let items: Category[] = [];
  $: items = [...categories];
  let toDelete: Category | null = null;

  function consider(e: CustomEvent<{ items: Category[] }>) {
    items = e.detail.items;
  }
  function finalize(e: CustomEvent<{ items: Category[] }>) {
    items = e.detail.items;
    $reorderMutation.mutate(items.map((c, i) => ({ id: c.id, order_index: i })));
  }
</script>

<div class="q-tablewrap">
  <table class="q-table">
    <thead>
      <tr>
        <th style="width: 40px"><span class="sr-only">Дараалал</span></th>
        <th>Ангилал</th>
        <th class="num">Хоолны тоо</th>
        <th class="end"><span class="sr-only">Үйлдэл</span></th>
      </tr>
    </thead>
    <tbody use:dndzone={{ items, dragDisabled, flipDurationMs: 150 }} on:consider={consider} on:finalize={finalize}>
      {#each items as c, i (c.id)}
        <tr>
          <td style="width: 40px; padding-right: 0">
            <span class="inline-flex text-ink-subtle {dragDisabled ? '' : 'cursor-grab'}" aria-label="Чирж зөөх">
              <GripVertical size={20} strokeWidth={1.75} />
            </span>
          </td>
          <td><b>{c.name}</b><span class="q-table__sub">Цэсэнд {i + 1}-т</span></td>
          <td class="num">{c.menu_item_count ?? 0} хоол</td>
          <td class="end">
            <Button variant="ghost" icon size="sm" aria-label="{c.name} засах" on:click={() => dispatch("edit", c)}>
              <Pencil size={20} strokeWidth={1.75} />
            </Button>
            <Button
              variant="danger-ghost"
              icon
              size="sm"
              aria-label="{c.name} устгах"
              title={c.menu_item_count ? "Хоолтой ангиллыг устгах боломжгүй" : undefined}
              disabled={!!c.menu_item_count}
              on:click={() => (toDelete = c)}
            >
              <Trash2 size={20} strokeWidth={1.75} />
            </Button>
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<ConfirmDialog
  open={!!toDelete}
  title="{toDelete?.name ?? ''} ангиллыг устгах уу?"
  description="Устгасны дараа сэргээх боломжгүй."
  confirmText="Устгах"
  loading={$deleteMutation.isPending}
  onConfirm={() => toDelete && $deleteMutation.mutate(toDelete.id, { onSuccess: () => (toDelete = null) })}
  onCancel={() => (toDelete = null)}
/>
