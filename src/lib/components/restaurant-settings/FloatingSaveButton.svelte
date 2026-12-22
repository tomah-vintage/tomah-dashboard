<script lang="ts">
  import { Button } from "$lib/components/ui/button";
  import { restaurantSettingsStore } from "$lib/stores/restaurantSettingsStore";

  export let onSave: () => void;
  export let isSaving: boolean = false;

  let hasChanges = false;

  // Subscribe to hasChanges derived store
  restaurantSettingsStore.hasChanges.subscribe(value => {
    hasChanges = value;
  });
</script>

{#if hasChanges}
  <div class="fixed bottom-6 right-6 z-[9999]">
    <div class="bg-surface rounded-lg shadow-[var(--shadow-pop)] border border-line p-4">
      <p class="text-sm text-ink-muted mb-3 font-medium">Өөрчлөлт хадгалаагүй</p>
      <Button
        on:click={onSave}
        disabled={isSaving}
        variant="primary"
        size="lg"
        class="w-full"
      >
        {isSaving ? "Хадгалж байна..." : "Хадгалах"}
      </Button>
    </div>
  </div>
{/if}
