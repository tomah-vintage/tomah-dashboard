<script lang="ts">
  // Card view of the menu list (design/screens/menu-items.html "Карт").
  import { Trash2, Star } from "@lucide/svelte";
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
    $deleteMenuItemMutation.mutate(itemToDelete.id, { onSuccess: () => (itemToDelete = null) });
  }
</script>

<div class="grid gap-4 px-4 pb-4 [grid-template-columns:repeat(auto-fill,minmax(240px,1fr))]">
  {#each menuItems as item (item.id)}
    <article class="q-card grid gap-3 p-4">
      <a href="{base}/menu/{item.id}" class="q-item text-ink no-underline">
        <Thumb name={item.name} src={item.img_urls?.[0]} size="lg" />
        <div class="min-w-0">
          <b class="truncate">{item.name}</b>
          <span class="q-table__sub truncate">
            {item.categories.map((id: number) => categoryNames.get(id)).filter(Boolean).join(", ") || "Ангилалгүй"}
          </span>
        </div>
      </a>
      <div class="flex items-center justify-between gap-2">
        <b class="num">{formatPrice(item.price)}</b>
        <div class="flex items-center gap-2">
          {#if item.is_emphasized}<Star size={20} strokeWidth={1.75} class="fill-current text-brand-strong" aria-label="Онцлох" />{/if}
          <Badge tone={item.is_available ? "success" : "neutral"}>{item.is_available ? "Идэвхтэй" : "Идэвхгүй"}</Badge>
          <button
            type="button"
            class="q-btn q-btn--danger-ghost q-btn--icon q-btn--sm"
            aria-label="{item.name} устгах"
            onclick={() => (itemToDelete = item)}
          >
            <Trash2 size={20} strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </article>
  {/each}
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
