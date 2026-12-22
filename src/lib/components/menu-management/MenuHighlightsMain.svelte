<script lang="ts">
  // design/screens/featured.html
  import { Search, X, Star, CircleAlert } from "@lucide/svelte";
  import {
    createGetMenuItemsQuery,
    createGetCategoriesQuery,
    createUpdateEmphasizedMenuItemsMutation,
  } from "$lib/queries/menu-queries";
  import { Button } from "$lib/components/ui/button";
  import { PageHeader, Thumb } from "$lib/components/ui";
  import { formatPrice } from "$lib/utils/formatters";
  import type { MenuItem } from "$lib/types/menu";
  import toast from "svelte-french-toast";

  const MAX = 6;
  // shortcut: loads the first 100 dishes (API max page size), add server search if a menu outgrows that.
  const itemsQuery = createGetMenuItemsQuery(1, 100);
  const categoriesQuery = createGetCategoriesQuery();
  const saveMutation = createUpdateEmphasizedMenuItemsMutation();

  let search = $state("");
  let selected = $state<number[] | null>(null);

  let items = $derived(($itemsQuery.data?.results ?? []) as MenuItem[]);
  let byId = $derived(new Map(items.map((i) => [i.id, i])));
  let categoryName = $derived(new Map(($categoriesQuery.data ?? []).map((c) => [c.id, c.name])));
  let picked = $derived(selected ?? items.filter((i) => i.is_emphasized).map((i) => i.id));
  let available = $derived(items.filter((i) => i.is_available));
  let shown = $derived(
    search.trim() ? available.filter((i) => i.name.toLowerCase().includes(search.trim().toLowerCase())) : available,
  );

  function toggle(id: number) {
    selected = picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id];
  }

  function save() {
    // Backend's serializer rejects an empty list, so clearing all is not possible yet.
    if (!picked.length) return toast.error("Дор хаяж нэг хоол сонгоно уу");
    $saveMutation.mutate(
      { menu_item_ids: picked },
      {
        onSuccess: () => {
          toast.success("Онцлох хоол хадгалагдлаа");
          selected = null;
        },
        onError: (e) => toast.error(`Хадгалж чадсангүй: ${e.message}`),
      },
    );
  }
</script>

<div class="grid gap-6">
  <PageHeader title="Онцлох хоол" description="Хэрэглэгчийн аппын нүүрэнд тусгайлан харагдана. {MAX} хүртэл хоол сонгоно.">
    <Button on:click={save} disabled={selected === null || $saveMutation.isPending}>
      {$saveMutation.isPending ? "Хадгалж байна…" : "Хадгалах"}
    </Button>
  </PageHeader>

  {#if $itemsQuery.isError}
    <div class="q-notice q-notice--danger">
      <CircleAlert aria-hidden="true" />
      <p><strong>Хоол ачаалж чадсангүй</strong>{$itemsQuery.error?.message}</p>
    </div>
  {:else}
    <div class="flex flex-wrap items-start gap-6">
      <section class="q-card min-w-0" style="flex: 1 1 360px">
        <div class="q-card__head">
          <div>
            <h2 class="q-card__title">Онцлох · {picked.length} / {MAX}</h2>
            <p class="q-card__meta">Аппад энэ дарааллаар гарна.</p>
          </div>
        </div>
        <div class="q-card__body grid gap-3">
          {#if $itemsQuery.isLoading}
            {#each Array(3) as _}<div class="q-skel h-[70px]"></div>{/each}
          {:else}
            {#each picked as id, i (id)}
              {@const item = byId.get(id)}
              {#if item}
                <div class="flex items-center gap-3 rounded-md border border-line bg-surface p-3">
                  <span class="num w-4 font-extrabold text-ink-subtle">{i + 1}</span>
                  <Thumb name={item.name} src={item.img_urls?.[0]} />
                  <div class="min-w-0 flex-1">
                    <b>{item.name}</b>
                    <span class="q-table__sub">{item.categories.map((c) => categoryName.get(c)).filter(Boolean).join(", ")}</span>
                  </div>
                  <b class="num">{formatPrice(item.price)}</b>
                  <Button variant="ghost" icon size="sm" aria-label="{item.name} онцлохоос хасах" on:click={() => toggle(id)}>
                    <X size={20} strokeWidth={1.75} />
                  </Button>
                </div>
              {/if}
            {/each}
            {#if picked.length < MAX}
              <div class="flex h-[70px] items-center justify-center rounded-md border-[1.5px] border-dashed border-line-strong text-sm font-semibold text-ink-subtle">
                Баруун талаас хоол сонгоно уу
              </div>
            {/if}
          {/if}
        </div>
      </section>

      <section class="q-card min-w-0" style="flex: 2 1 520px">
        <div class="q-card__head">
          <div>
            <h2 class="q-card__title">Цэснээс сонгох</h2>
            <p class="q-card__meta">Идэвхтэй {available.length} хоол</p>
          </div>
          <div class="q-affix q-affix--start q-toolbar__search">
            <span class="q-affix__start"><Search aria-hidden="true" /></span>
            <input class="q-input" type="search" placeholder="Хоол хайх" aria-label="Хоол хайх" bind:value={search} />
          </div>
        </div>
        <div class="q-card__body">
          {#if $itemsQuery.isLoading}
            <div class="grid gap-4" style="grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr))">
              {#each Array(6) as _}<div class="q-skel h-[120px]"></div>{/each}
            </div>
          {:else if shown.length === 0}
            <div class="q-empty">
              <span class="q-empty__icon"><Star aria-hidden="true" /></span>
              <h3>{search ? "Хайлтад тохирох хоол алга" : "Идэвхтэй хоол алга"}</h3>
              <p>{search ? "Өөр нэрээр хайж үзнэ үү." : "Цэсэнд идэвхтэй хоол нэмсний дараа энд гарна."}</p>
            </div>
          {:else}
            <div class="grid gap-4" style="grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr))">
              {#each shown as item (item.id)}
                {@const on = picked.includes(item.id)}
                <div class="flex flex-col gap-3 rounded-md border p-4 {on ? 'border-brand bg-brand-soft' : 'border-line bg-surface'}">
                  <div class="flex items-center gap-3">
                    <Thumb name={item.name} src={item.img_urls?.[0]} />
                    <div class="min-w-0">
                      <b class="block">{item.name}</b>
                      <span class="num text-[13px] text-ink-muted">{formatPrice(item.price)}</span>
                    </div>
                  </div>
                  <button
                    class="q-chip justify-center"
                    type="button"
                    aria-pressed={on}
                    disabled={!on && picked.length >= MAX}
                    onclick={() => toggle(item.id)}
                  >
                    {on ? "Онцолсон" : "Онцлох"}
                  </button>
                </div>
              {/each}
            </div>
          {/if}
        </div>
      </section>
    </div>
  {/if}
</div>
