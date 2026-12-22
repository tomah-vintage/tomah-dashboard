<script lang="ts">
  import { createGetPlatformBannersQuery } from "$lib/queries/platform-banner-queries";
  import PlatformBannersList from "./PlatformBannersList.svelte";
  import PlatformBannerFormModal from "./PlatformBannerFormModal.svelte";
  import SearchInput from "$lib/components/ui/SearchInput.svelte";
  import { Button } from "$lib/components/ui/button";
  import { Plus } from "@lucide/svelte";
  import type { PlatformBanner } from "$lib/types/platform-banner";

  const platformBannersQuery = createGetPlatformBannersQuery();

  $: platformBanners = $platformBannersQuery.data || [];

  let searchValue = "";
  let showAddBannerModal = false;
  let selectedBanner: PlatformBanner | null = null;

  // Filter banners by restaurant name
  $: filteredBanners = searchValue.trim() 
    ? platformBanners.filter(banner => 
        banner.restaurant_name.toLowerCase().includes(searchValue.toLowerCase().trim())
      )
    : platformBanners;

  function openAddBannerModal() {
    selectedBanner = null;
    showAddBannerModal = true;
  }

  function handleEdit(event: CustomEvent<PlatformBanner>) {
    selectedBanner = event.detail;
    showAddBannerModal = true;
  }
</script>

<div class="min-h-screen bg-sunken">
  <!-- Header Section -->
  <div class="bg-surface border-b border-line shadow-[var(--shadow-card)]">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="py-6">
        <h1 class="text-3xl font-bold text-ink">Баннер сурталчилгаа</h1>
        <p class="mt-1 text-sm text-ink-muted">Платформын баннер сурталчилгааг удирдах хэсэг</p>
      </div>
    </div>
  </div>

  <!-- Main Content -->
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div class="bg-surface rounded-lg shadow-[var(--shadow-card)] border border-line p-6">
      <!-- Header -->
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-xl font-semibold text-ink">Баннерын жагсаалт</h2>
        <div class="flex items-center space-x-2">
          <SearchInput
            placeholder="Рестораны нэрээр хайх..."
            bind:value={searchValue}
            size="md"
          />
          <Button on:click={openAddBannerModal}>
            <Plus class="w-4 h-4 mr-1" />
            Шинэ баннер нэмэх
          </Button>
        </div>
      </div>

      <!-- Platform Banners List -->
      {#if $platformBannersQuery.isLoading}
        <div class="flex items-center justify-center py-8">
          <div class="text-ink-muted">Баннер ачаалж байна...</div>
        </div>
      {:else if $platformBannersQuery.isError}
        <div class="flex items-center justify-center py-8">
          <div class="text-danger">Алдаа гарлаа: {$platformBannersQuery.error?.message}</div>
        </div>
      {:else if filteredBanners.length === 0}
        <div class="flex items-center justify-center py-8">
          <div class="text-ink-muted">
            {searchValue.trim() ? 'Хайлтад тохирох баннер олдсонгүй.' : 'Одоогоор баннер сурталчилгаа байхгүй байна.'}
          </div>
        </div>
      {:else}
        <PlatformBannersList banners={filteredBanners} on:edit={handleEdit} />
      {/if}
    </div>
  </div>
</div>

<PlatformBannerFormModal 
  bind:showModal={showAddBannerModal} 
  banner={selectedBanner}
  on:close={() => { selectedBanner = null; }}
/>