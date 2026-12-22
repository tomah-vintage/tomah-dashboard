<script lang="ts">
  import { Button } from "$lib/components/ui/button";
  import { Save } from "@lucide/svelte";
  import CircularLoader from "$lib/components/ui/CircularLoader.svelte";

  let { isPending } = $props<{ isPending: boolean }>();
</script>

<div class="bg-surface rounded-lg shadow p-6">
  <div class="flex justify-between items-center">
    <div class="text-sm text-ink-muted">
      {#if isPending}
        <div class="flex items-center space-x-2">
          <CircularLoader size="xs" color="gray" />
          <span>Хадгалж байна...</span>
        </div>
      {:else}
        <span>Бүх мэдээллийг бөглөсний дараа хадгална уу.</span>
      {/if}
    </div>

    <div class="flex space-x-3">
      <Button href="/menu" variant="secondary" disabled={isPending}>
        Цуцлах
      </Button>
      <Button type="submit" disabled={isPending} class="min-w-[120px]">
        {#if isPending}
          <div class="flex items-center space-x-2">
            <CircularLoader size="xs" color="white" />
            <span>Хадгалж байна...</span>
          </div>
        {:else}
          <div class="flex items-center space-x-2">
            <Save class="w-4 h-4" />
            <span>Хадгалах</span>
          </div>
        {/if}
      </Button>
    </div>
  </div>
</div>
