<script lang="ts">
  // design/screens/menu-items.html
  import { writable } from "svelte/store";
  import { Search, List, LayoutGrid, CircleAlert, UtensilsCrossed } from "@lucide/svelte";
  import { base } from "$app/paths";
  import MenuManagementList from "./MenuManagementList.svelte";
  import MenuCardView from "./MenuCardView.svelte";
  import { createGetMenuItemsQuery, createGetCategoriesQuery, type MenuItemFilters } from "$lib/queries/menu-queries";
  import { Pagination } from "$lib/components/ui/pagination";
  import { PageHeader } from "$lib/components/ui";
  import Button from "$lib/components/ui/button/Button.svelte";

  const PAGE_SIZE = 20;
  const filters = writable<MenuItemFilters>({ page: 1, page_size: PAGE_SIZE, search: "", category: "" });
  const menuItemsQuery = createGetMenuItemsQuery(filters);
  const categoriesQuery = createGetCategoriesQuery();

  let search = $state("");
  let category = $state<number | "">("");
  let availability = $state<"all" | "available" | "unavailable">("all");
  let viewMode = $state<"table" | "grid">("table");
  let timer: ReturnType<typeof setTimeout>;

  function onSearch() {
    clearTimeout(timer);
    timer = setTimeout(() => filters.update((f) => ({ ...f, search, page: 1 })), 300);
  }

  const categories = $derived($categoriesQuery.data ?? []);
  const categoryNames = $derived(new Map(categories.map((c) => [c.id, c.name])));
  const data = $derived($menuItemsQuery.data);
  // shortcut: the API has no is_available filter, so status filters the current page only; add `is_available` to MenuItemFilter to fix.
  const items = $derived(
    (data?.results ?? []).filter((i) => availability === "all" || i.is_available === (availability === "available")),
  );
  const filtered = $derived(!!($filters.search || $filters.category || availability !== "all"));

  function clearFilters() {
    search = "";
    category = "";
    availability = "all";
    filters.update((f) => ({ ...f, search: "", category: "", page: 1 }));
  }
</script>

<PageHeader title="Хоолнууд" description="Цэсэнд харагдах хоол, үнэ, төлөв.">
  <Button variant="primary" href="{base}/menu/new">Хоол нэмэх</Button>
</PageHeader>

<section class="q-card overflow-hidden">
  <div class="q-toolbar p-4">
    <label class="q-toolbar__search relative">
      <span class="sr-only">Хоолны нэрээр хайх</span>
      <Search size={20} strokeWidth={1.75} class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
      <input class="q-input pl-10" type="search" placeholder="Хоолны нэрээр хайх" bind:value={search} oninput={onSearch} />
    </label>
    <select
      class="q-select w-auto"
      aria-label="Ангилал"
      bind:value={category}
      onchange={() => filters.update((f) => ({ ...f, category, page: 1 }))}
    >
      <option value="">Бүх ангилал</option>
      {#each categories as c (c.id)}<option value={c.id}>{c.name}</option>{/each}
    </select>
    <select class="q-select w-auto" aria-label="Төлөв" bind:value={availability}>
      <option value="all">Бүх төлөв</option>
      <option value="available">Идэвхтэй</option>
      <option value="unavailable">Идэвхгүй</option>
    </select>
    <div class="q-toolbar__end">
      <div class="q-seg" role="group" aria-label="Харагдац">
        <button type="button" aria-pressed={viewMode === "table"} aria-label="Жагсаалт" onclick={() => (viewMode = "table")}>
          <List size={20} strokeWidth={1.75} />
        </button>
        <button type="button" aria-pressed={viewMode === "grid"} aria-label="Карт" onclick={() => (viewMode = "grid")}>
          <LayoutGrid size={20} strokeWidth={1.75} />
        </button>
      </div>
    </div>
  </div>

  {#if $menuItemsQuery.isLoading}
    <div class="grid gap-3 px-4 pb-4">
      {#each Array(6) as _}<div class="q-skel h-12"></div>{/each}
    </div>
  {:else if $menuItemsQuery.isError}
    <div class="q-notice q-notice--danger m-4" role="alert">
      <CircleAlert size={20} strokeWidth={1.75} aria-hidden="true" />
      <p><strong>Хоолны жагсаалт ачаалсангүй</strong>{$menuItemsQuery.error?.message ?? ""}</p>
      <Button variant="secondary" size="sm" on:click={() => $menuItemsQuery.refetch()}>Дахин оролдох</Button>
    </div>
  {:else if !items.length}
    <div class="q-empty">
      <span class="q-empty__icon"><UtensilsCrossed strokeWidth={1.75} /></span>
      {#if filtered}
        <h3>Хайлтад тохирох хоол алга</h3>
        <p>Шүүлтүүрээ өөрчилж үзнэ үү.</p>
        <Button variant="secondary" on:click={clearFilters}>Шүүлтүүр арилгах</Button>
      {:else}
        <h3>Цэсэнд хоол алга</h3>
        <p>Эхний хоолоо нэмээд цэсээ бүрдүүлнэ.</p>
        <Button variant="secondary" href="{base}/menu/new">Хоол нэмэх</Button>
      {/if}
    </div>
  {:else if viewMode === "table"}
    <MenuManagementList menuItems={items} {categoryNames} />
  {:else}
    <MenuCardView menuItems={items} {categoryNames} />
  {/if}

  {#if data && data.count > PAGE_SIZE}
    <div class="border-t border-line px-4">
      <Pagination
        currentPage={$filters.page ?? 1}
        totalPages={Math.ceil(data.count / PAGE_SIZE)}
        onPageChange={(page) => filters.update((f) => ({ ...f, page }))}
        totalItems={data.count}
        page_size={PAGE_SIZE}
      />
    </div>
  {/if}
</section>
