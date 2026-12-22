<script lang="ts" module>
  export const positionLabels: Record<string, string> = {
    TOP: "Нүүрний дээд хэсэг",
    MIDDLE: "Нүүрний дунд хэсэг",
    BOTTOM: "Нүүрний доод хэсэг",
    SIDEBAR: "Хажуу хэсэг",
  };

</script>

<script lang="ts">
  // Add a banner of the given layout type. Magazine banners also pick a position.
  import { ImagePlus } from "@lucide/svelte";
  import { Button } from "$lib/components/ui/button";
  import Modal from "$lib/components/ui/modal/Modal.svelte";
  import { BannerLayoutType, BannerPosition } from "$lib/types/banner";

  let {
    open = $bindable(false),
    layoutType,
    saving = false,
    onSave,
  }: {
    open: boolean;
    layoutType: BannerLayoutType;
    saving?: boolean;
    onSave: (v: { file: File; layout_type: BannerLayoutType; position: BannerPosition }) => void;
  } = $props();

  let file = $state<File | null>(null);
  let preview = $state("");
  let position = $state<BannerPosition>(BannerPosition.Top);
  let error = $state("");

  $effect(() => {
    if (open) {
      file = null;
      preview = "";
      position = BannerPosition.Top;
      error = "";
    }
  });

  function pick(e: Event) {
    const f = (e.currentTarget as HTMLInputElement).files?.[0];
    if (!f) return;
    if (f.size > 2 * 1024 * 1024) return (error = "Зураг 2MB-аас ихгүй байна.");
    error = "";
    file = f;
    if (preview) URL.revokeObjectURL(preview);
    preview = URL.createObjectURL(f);
  }

  function submit(e: SubmitEvent) {
    e.preventDefault();
    if (!file) return (error = "Зураг сонгоно уу.");
    onSave({
      file,
      layout_type: layoutType,
      position: layoutType === BannerLayoutType.Magazine ? position : BannerPosition.Top,
    });
  }
</script>

<Modal isOpen={open} onClose={() => (open = false)}>
  <h2 class="q-card__title mb-5 pr-10">Баннер нэмэх</h2>
  <form class="grid gap-4" onsubmit={submit}>
    <div class="q-field">
      <span class="q-label">Зураг</span>
      {#if preview}
        <img src={preview} alt="" class="aspect-video w-full rounded-md border border-line object-cover" />
      {/if}
      <label class="q-drop">
        <ImagePlus aria-hidden="true" />
        <strong>{file ? "Өөр зураг сонгох" : "Зураг оруулах"}</strong>
        1600 × 900 пиксел, JPG эсвэл PNG, 2MB хүртэл
        <input type="file" accept="image/png,image/jpeg" hidden onchange={pick} />
      </label>
      {#if error}<span class="q-error" role="alert">{error}</span>{/if}
    </div>

    {#if layoutType === BannerLayoutType.Magazine}
      <div class="q-field">
        <span class="q-label">Байршил</span>
        <div class="q-chips">
          {#each Object.values(BannerPosition) as p}
            <button type="button" class="q-chip" aria-pressed={position === p} onclick={() => (position = p)}>
              {positionLabels[p]}
            </button>
          {/each}
        </div>
      </div>
    {/if}

    <div class="flex justify-end gap-2">
      <Button variant="secondary" type="button" on:click={() => (open = false)}>Болих</Button>
      <Button type="submit" disabled={saving}>{saving ? "Хадгалж байна…" : "Хадгалах"}</Button>
    </div>
  </form>
</Modal>
