<script lang="ts">
  // Add or rename a category. Pass `category` to rename.
  import { createMutation, useQueryClient } from "@tanstack/svelte-query";
  import { apiFetch } from "$lib/utils/api";
  import { PUBLIC_BACKEND_URL } from "$env/static/public";
  import { Button } from "$lib/components/ui/button";
  import Modal from "$lib/components/ui/modal/Modal.svelte";
  import type { Category } from "$lib/types/category";

  let {
    showModal = $bindable(false),
    restaurantId,
    category = null,
  }: { showModal: boolean; restaurantId: number | string; category?: Category | null } = $props();

  let name = $state("");
  let error = $state("");
  $effect(() => {
    if (showModal) {
      name = category?.name ?? "";
      error = "";
    }
  });

  const queryClient = useQueryClient();
  const saveMutation = createMutation<Category, Error, string>({
    mutationFn: (n) =>
      apiFetch<Category>(
        category ? `${PUBLIC_BACKEND_URL}/api/item-category/${category.id}/` : `${PUBLIC_BACKEND_URL}/api/item-category/`,
        {
          method: category ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(category ? { name: n } : { name: n, restaurant: Number(restaurantId) }),
        },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      showModal = false;
    },
    onError: () => {
      error = "Хадгалж чадсангүй. Ижил нэртэй ангилал байгаа эсэхийг шалгана уу.";
    },
  });

  function submit(e: SubmitEvent) {
    e.preventDefault();
    const n = name.trim();
    if (!n) return (error = "Ангиллын нэр оруулна уу.");
    if (n.length > 50) return (error = "Ангиллын нэр 50 тэмдэгтээс ихгүй.");
    $saveMutation.mutate(n);
  }
</script>

<Modal isOpen={showModal} onClose={() => (showModal = false)}>
  <h2 class="q-card__title mb-5 pr-10">{category ? "Ангилал засах" : "Ангилал нэмэх"}</h2>
  <form class="grid gap-4" onsubmit={submit}>
    <div class="q-field">
      <label class="q-label" for="category-name">Ангиллын нэр</label>
      <input class="q-input" id="category-name" bind:value={name} aria-invalid={!!error} oninput={() => (error = "")} />
      {#if error}<span class="q-error" role="alert">{error}</span>{/if}
    </div>
    <div class="flex justify-end gap-2">
      <Button variant="secondary" type="button" on:click={() => (showModal = false)}>Болих</Button>
      <Button type="submit" disabled={$saveMutation.isPending}>
        {$saveMutation.isPending ? "Хадгалж байна…" : "Хадгалах"}
      </Button>
    </div>
  </form>
</Modal>
