<script lang="ts">
  import { createGetCategoriesQuery } from "$lib/queries/menu-queries";
  import CategoryList from "./CategoryList.svelte";
  import CategoryFormModal from "./CategoryFormModal.svelte";
  import { Button } from "$lib/components/ui/button";
  import { PageHeader } from "$lib/components/ui";
  import type { Category } from "$lib/types/category";
  import { Search, Tags, CircleAlert } from "@lucide/svelte";

  export let restaurantId: number | string;

  const categoriesQuery = createGetCategoriesQuery();

  let search = "";
  let showModal = false;
  let editing: Category | null = null;

  $: categories = ($categoriesQuery.data ?? []) as Category[];
  $: q = search.trim().toLowerCase();
  $: shown = q ? categories.filter((c) => c.name.toLowerCase().includes(q)) : categories;

  function open(c: Category | null) {
    editing = c;
    showModal = true;
  }
</script>

<div class="grid gap-6">
  <PageHeader title="Ангилал" description="Цэсийн ангилал ба тэдгээрийн дараалал.">
    <Button on:click={() => open(null)}>Ангилал нэмэх</Button>
  </PageHeader>

  <section class="q-card overflow-hidden">
    <div class="p-4">
      <div class="q-toolbar">
        <div class="q-affix q-affix--start q-toolbar__search">
          <span class="q-affix__start"><Search aria-hidden="true" /></span>
          <input class="q-input" type="search" placeholder="Ангиллын нэрээр хайх" aria-label="Ангиллын нэрээр хайх" bind:value={search} />
        </div>
        <span class="q-help ml-auto">Мөрийг чирж цэсийн дарааллыг өөрчилнө. Хоолтой ангиллыг устгах боломжгүй.</span>
      </div>
    </div>

    {#if $categoriesQuery.isLoading}
      <div class="grid gap-3 p-4">
        {#each Array(5) as _}<div class="q-skel h-12"></div>{/each}
      </div>
    {:else if $categoriesQuery.isError}
      <div class="p-4">
        <div class="q-notice q-notice--danger">
          <CircleAlert aria-hidden="true" />
          <p><strong>Ангилал ачаалж чадсангүй</strong>{$categoriesQuery.error?.message}</p>
        </div>
      </div>
    {:else if shown.length === 0}
      <div class="q-empty">
        <span class="q-empty__icon"><Tags aria-hidden="true" /></span>
        <h3>{q ? "Хайлтад тохирох ангилал алга" : "Ангилал алга"}</h3>
        <p>{q ? "Өөр нэрээр хайж үзнэ үү." : "Хоолоо ангилалд хуваавал цэс уншихад амар."}</p>
      </div>
    {:else}
      <CategoryList categories={shown} dragDisabled={!!q} on:edit={(e) => open(e.detail)} />
    {/if}
  </section>
</div>

<CategoryFormModal bind:showModal {restaurantId} category={editing} />
