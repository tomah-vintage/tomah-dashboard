<script lang="ts">
  // Dialog shell: design/system/README.md (radius-lg, shadow-pop, scrim). Content supplies its own title.
  import { X } from "@lucide/svelte";

  export let isOpen: boolean;
  export let onClose: () => void;
</script>

<svelte:window on:keydown={(e) => isOpen && e.key === "Escape" && onClose()} />

{#if isOpen}
  <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
  <div class="fixed inset-0 z-50 grid place-items-center bg-scrim p-4" on:click={onClose}>
    <div
      class="q-card relative w-full max-w-md rounded-lg p-6"
      style="box-shadow: var(--shadow-pop)"
      role="dialog"
      aria-modal="true"
      on:click|stopPropagation
    >
      <button type="button" class="q-btn q-btn--ghost q-btn--icon absolute right-3 top-3" on:click={onClose} aria-label="Хаах">
        <X size={20} strokeWidth={1.75} />
      </button>
      <slot />
    </div>
  </div>
{/if}
