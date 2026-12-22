<script lang="ts">
  // design/screens/menu-items.html table
  import { Pencil, Trash2, Star } from "@lucide/svelte";
  import { base } from "$app/paths";
  import type { MenuItem } from "$lib/types/menu";
  import { formatPrice } from "$lib/utils/formatters";
  import { createDeleteMenuItemMutation } from "$lib/queries/menu-queries";
  import ConfirmDialog from "$lib/components/ui/ConfirmDialog.svelte";
  import Badge from "$lib/components/ui/badge/Badge.svelte";
  import { Thumb } from "$lib/components/ui";

  let { menuItems, categoryNames = new Map() } = $props<{
    menuItems: MenuItem[];
    categoryNames?: Map<number, string>;
  }>();

  let itemToDelete = $state<MenuItem | null>(null);
  const deleteMenuItemMutation = createDeleteMenuItemMutation();

  function confirmDelete() {
    if (!itemToDelete) return;
    // Dialog stays open on error so the user can retry; the mutation toasts the error.
    $deleteMenuItemMutation.mutate(itemToDelete.id, { onSuccess: () => (itemToDelete = null) });
  }

  const cats = (item: MenuItem) => item.categories.map((id: number) => categoryNames.get(id)).filter(Boolean).join(", ");
</script>

<div class="q-tablewrap">
  <table class="q-table">
    <thead>
      <tr>
        <th>Хоол</th>
        <th>Ангилал</th>
        <th class="num">Үнэ</th>
        <th>Онцлох</th>
        <th>Төлөв</th>
        <th class="end"><span class="sr-only">Үйлдэл</span></th>
      </tr>
    </thead>
    <tbody>
      {#each menuItems as item (item.id)}
        <tr>
          <td>
            <a href="{base}/menu/{item.id}" class="q-item text-ink no-underline">
              <Thumb name={item.name} src={item.img_urls?.[0]} />
              <div class="min-w-0">
                <b>{item.name}</b>
                {#if item.description}<span class="q-table__sub line-clamp-1">{item.description}</span>{/if}
              </div>
            </a>
          </td>
          <td>{cats(item) || "—"}</td>
          <td class="num"><b>{formatPrice(item.price)}</b></td>
          <td>
            {#if item.is_emphasized}
              <Star size={20} strokeWidth={1.75} class="fill-current text-brand-strong" aria-label="Онцлох" />
            {:else}
              <Star size={20} strokeWidth={1.75} class="text-ink-subtle" aria-label="Онцлох биш" />
            {/if}
          </td>
          <td>
            <Badge tone={item.is_available ? "success" : "neutral"}>{item.is_available ? "Идэвхтэй" : "Идэвхгүй"}</Badge>
          </td>
          <td class="end whitespace-nowrap">
            <a class="q-btn q-btn--ghost q-btn--icon q-btn--sm" href="{base}/menu/{item.id}" aria-label="{item.name} засах">
              <Pencil size={20} strokeWidth={1.75} />
            </a>
            <button
              type="button"
              class="q-btn q-btn--danger-ghost q-btn--icon q-btn--sm"
              aria-label="{item.name} устгах"
              onclick={() => (itemToDelete = item)}
            >
              <Trash2 size={20} strokeWidth={1.75} />
            </button>
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<ConfirmDialog
  open={!!itemToDelete}
  title="Хоол устгах уу?"
  description={itemToDelete ? `"${itemToDelete.name}" цэснээс бүр мөсөн устна. Буцаах боломжгүй.` : ""}
  confirmText="Устгах"
  cancelText="Болих"
  loading={$deleteMenuItemMutation.isPending}
  onConfirm={confirmDelete}
  onCancel={() => (itemToDelete = null)}
/>
