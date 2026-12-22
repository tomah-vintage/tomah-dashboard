<script lang="ts">
  import { createGetAdminRestaurantsQuery } from "$lib/queries/restaurant-queries";
  import {
    RestaurantsTableHeader,
    RestaurantsTable,
    RestaurantsTableSkeleton,
  } from "$lib/components/restaurants";
  import { Pagination } from "$lib/components/ui/pagination";
  import { base } from "$app/paths";

  let currentPage = 1;
  let page_size = 10;

  $: getRestaurants = createGetAdminRestaurantsQuery(currentPage, page_size);

  $: ({ data: paginatedData, isLoading, isError, error } = $getRestaurants);

  $: restaurants = paginatedData?.results || [];

  let searchQuery = "";

  $: filteredRestaurants = restaurants.filter((r) =>
    r.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  function handlePageChange(page: number) {
    currentPage = page;
  }
</script>

<svelte:head>
  <title>Ресторанууд | Qpick</title>
</svelte:head>

<div class="min-h-screen bg-sunken">
  <!-- Header Section -->
  <div class="bg-surface border-b border-line shadow-[var(--shadow-card)]">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="py-6">
        <h1 class="text-3xl font-bold text-ink">Ресторанууд</h1>
        <p class="mt-1 text-sm text-ink-muted">
          Бүх ресторануудын жагсаалт болон удирдлага
        </p>
      </div>
    </div>
  </div>

  <!-- Main Content -->
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div
      class="bg-surface rounded-lg shadow-[var(--shadow-card)] border border-line p-6 space-y-6"
    >
      <RestaurantsTableHeader bind:searchQuery />

      {#if isLoading}
        <RestaurantsTableSkeleton />
      {:else if isError}
        <div class="text-center py-10">
          <p class="text-danger">
            Алдаа гарлаа: {error?.message || "Тодорхойгүй алдаа"}
          </p>
        </div>
      {:else if filteredRestaurants.length === 0}
        <div class="text-center py-16">
          <div class="flex flex-col items-center space-y-4">
            {#if searchQuery}
              <!-- Search no results -->
              <svg
                class="w-16 h-16 text-ink-subtle"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.5"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <div class="space-y-2">
                <h3 class="text-lg font-semibold text-ink-muted">
                  Хайлтын үр дүн олдсонгүй
                </h3>
                <p class="text-ink-muted">
                  "{searchQuery}" хайлтад тохирох ресторан байхгүй байна.
                </p>
                <button
                  class="text-info hover:text-info text-sm font-medium"
                  on:click={() => (searchQuery = "")}
                >
                  Хайлтыг арилгах
                </button>
              </div>
            {:else}
              <!-- Empty state -->
              <svg
                class="w-16 h-16 text-ink-subtle"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.5"
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
              <div class="space-y-2">
                <h3 class="text-lg font-semibold text-ink-muted">
                  Ресторан байхгүй байна
                </h3>
                <p class="text-ink-muted">Эхний ресторангаа нэмж эхлээрэй.</p>
              </div>
              <a
                href="{base}/restaurants/new"
                class="mt-4 bg-action text-on-action px-6 py-2 rounded-lg hover:bg-action transition-colors font-medium"
              >
                Шинэ ресторан нэмэх
              </a>
            {/if}
          </div>
        </div>
      {:else}
        <RestaurantsTable restaurants={filteredRestaurants} />
      {/if}
    </div>

    {#if !isLoading && !isError && paginatedData}
      <div class="mt-6">
        <Pagination
          {currentPage}
          totalPages={Math.ceil(paginatedData.count / page_size)}
          onPageChange={handlePageChange}
          totalItems={paginatedData.count}
          {page_size}
        />
      </div>
    {/if}
  </div>
</div>
