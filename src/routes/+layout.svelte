<script lang="ts">
  import { QueryClientProvider } from "@tanstack/svelte-query";
  import { queryClient } from "$lib/utils/query-client";
  import "../app.css";
  import Sidebar from "../lib/components/Sidebar.svelte";
  import { page } from "$app/stores";
  import type { PageData } from "./$types";
  import { sessionStore } from "$lib/stores/sessionStore";
  import { Toaster } from "svelte-french-toast";
  import { Menu } from "@lucide/svelte";

  export let data: PageData;

  // Set the store value whenever the layout data changes
  $: $sessionStore.user = data.user!;

  const noSidebarRoutes = ["/login", "/forgot-password", "/reset-password"];
  let drawerOpen = false;
</script>

<svelte:window on:keydown={(e) => e.key === "Escape" && (drawerOpen = false)} />

<QueryClientProvider client={queryClient}>
  <Toaster />
  {#if noSidebarRoutes.includes($page.url.pathname)}
    <slot />
  {:else}
    <div class="q-shell min-h-screen">
      <div class="app-nav" class:is-open={drawerOpen}>
        <Sidebar onNavigate={() => (drawerOpen = false)} />
      </div>
      {#if drawerOpen}
        <button class="app-scrim" type="button" aria-label="Цэс хаах" on:click={() => (drawerOpen = false)}></button>
      {/if}
      <main class="q-main">
        <button class="q-btn q-btn--secondary q-btn--icon app-menu-btn" type="button" aria-label="Цэс нээх" on:click={() => (drawerOpen = true)}>
          <Menu size={20} strokeWidth={1.75} />
        </button>
        <div class="q-content">
          <slot />
        </div>
      </main>
    </div>
  {/if}
</QueryClientProvider>
