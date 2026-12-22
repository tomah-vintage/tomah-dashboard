<script lang="ts">
  import type { PageData } from "./$types";
  import { GripVertical, Trash2, Image as ImageIcon } from "@lucide/svelte";
  import { dndzone } from "svelte-dnd-action";
  import toast from "svelte-french-toast";
  import { Button } from "$lib/components/ui/button";
  import { PageHeader } from "$lib/components/ui";
  import ConfirmDialog from "$lib/components/ui/ConfirmDialog.svelte";
  import BannerUploadModal, { positionLabels } from "$lib/components/banners/BannerUploadModal.svelte";
  import { BannerLayoutType, type Banner, type BannerPosition } from "$lib/types/banner";
  import {
    createGetBannersQuery,
    createAddBannerMutation,
    createUpdateBannerMutation,
    createDeleteBannerMutation,
  } from "$lib/queries/banner-queries";
  import { sessionStore } from "$lib/stores/sessionStore";
  import { formatDate } from "$lib/utils/formatters";

  let { data }: { data: PageData } = $props();

  const tabs = [
    { type: BannerLayoutType.Hero, label: "Том баннер" },
    { type: BannerLayoutType.Carousel, label: "Гүйдэг баннер" },
    { type: BannerLayoutType.Magazine, label: "Сэтгүүл маягийн" },
  ];

  const bannersQuery = createGetBannersQuery(data.banners || []);
  const addMutation = createAddBannerMutation();
  const updateMutation = createUpdateBannerMutation();
  const deleteMutation = createDeleteBannerMutation();

  let active = $state(BannerLayoutType.Hero);
  let showUpload = $state(false);
  let deleting = $state<Banner | null>(null);

  const all = $derived([...($bannersQuery.data ?? [])].sort((a, b) => a.order_index - b.order_index));
  const countOf = (t: BannerLayoutType) => all.filter((b) => b.layout_type === t).length;

  // Local copy so drag-and-drop can reorder before saving.
  let items = $state<Banner[]>([]);
  $effect(() => {
    items = all.filter((b) => b.layout_type === active);
  });

  async function save(v: { file: File; layout_type: BannerLayoutType; position: BannerPosition }) {
    const restaurantId = $sessionStore.user?.restaurant?.id;
    if (!restaurantId) return toast.error("Рестораны мэдээлэл олдсонгүй.");
    try {
      await $addMutation.mutateAsync({ ...v, restaurant: String(restaurantId) });
      toast.success("Баннер нэмэгдлээ");
      showUpload = false;
    } catch {
      toast.error("Баннер нэмж чадсангүй.");
    }
  }

  async function finalize(e: CustomEvent<{ items: Banner[] }>) {
    items = e.detail.items;
    try {
      // shortcut: one PATCH per moved banner; switch to /bulk-update/ if lists grow
      await Promise.all(
        items.map((b, i) => (b.order_index === i ? null : $updateMutation.mutateAsync({ ...b, order_index: i }))),
      );
    } catch {
      toast.error("Эрэмбийг хадгалж чадсангүй.");
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    try {
      await $deleteMutation.mutateAsync(deleting.id);
      toast.success("Баннер устгагдлаа");
    } catch {
      toast.error("Баннер устгаж чадсангүй.");
    }
    deleting = null;
  }
</script>

<svelte:head>
  <title>Баннер | Qpick</title>
</svelte:head>

<PageHeader title="Баннер" description="Хэрэглэгчийн аппын нүүрэнд гарах баннер, тэдгээрийн байршил.">
  <Button on:click={() => (showUpload = true)}>Баннер нэмэх</Button>
</PageHeader>

<section class="q-card overflow-hidden">
  <div class="px-6 pt-4">
    <div class="q-tabs" role="tablist" aria-label="Байршил">
      {#each tabs as t}
        <button type="button" role="tab" aria-selected={active === t.type} onclick={() => (active = t.type)}>
          {t.label} <span class="q-count bg-sunken text-ink-muted">{countOf(t.type)}</span>
        </button>
      {/each}
    </div>
    <p class="q-help mt-3 mb-4">
      Зураг 1600 × 900 пиксел, JPG эсвэл PNG, 2MB хүртэл. Аппад эрэмбээрээ зүүнээс баруун тийш гарна.
    </p>
  </div>

  {#if $bannersQuery.isLoading}
    <div class="grid gap-3 border-t border-line px-6 py-4">
      {#each [1, 2] as _}<div class="q-skel h-[126px]"></div>{/each}
    </div>
  {:else if $bannersQuery.isError}
    <div class="border-t border-line px-6 py-4">
      <div class="q-notice q-notice--danger" role="alert">
        <p><strong>Баннер ачаалж чадсангүй</strong>Хуудсаа дахин ачаална уу.</p>
      </div>
    </div>
  {:else if items.length === 0}
    <div class="q-empty border-t border-line">
      <div class="q-empty__icon"><ImageIcon aria-hidden="true" /></div>
      <h3>Энэ төрлийн баннер алга</h3>
      <p>"Баннер нэмэх" товчоор эхний баннераа оруулна уу.</p>
    </div>
  {:else}
    <div
      class="border-t border-line"
      use:dndzone={{ items, flipDurationMs: 150 }}
      onconsider={(e) => (items = e.detail.items)}
      onfinalize={finalize}
    >
      {#each items as b, i (b.id)}
        <div class="flex flex-wrap items-center gap-x-5 gap-y-4 px-6 py-4 bg-surface {i ? 'border-t border-line' : ''}">
          <span class="inline-flex cursor-grab text-ink-subtle" aria-label="Чирж зөөх"><GripVertical size={20} strokeWidth={1.75} /></span>
          <img src={b.image_url} alt="" class="aspect-video w-56 flex-none rounded-md bg-sunken object-cover" />
          <div class="min-w-0 flex-[1_1_220px]">
            <b class="block text-base leading-6">{tabs.find((t) => t.type === b.layout_type)?.label} {i + 1}</b>
            <span class="q-table__sub">{positionLabels[b.position] ?? b.position} · Эрэмбэ {i + 1}</span>
            <span class="q-table__sub num mt-0.5">Нэмсэн: {formatDate(b.created_at)}</span>
          </div>
          <Button
            variant="danger-ghost"
            size="sm"
            icon
            aria-label="Баннер {i + 1} устгах"
            on:click={() => (deleting = b)}
          >
            <Trash2 size={20} strokeWidth={1.75} />
          </Button>
        </div>
      {/each}
    </div>
  {/if}
</section>

<BannerUploadModal bind:open={showUpload} layoutType={active} saving={$addMutation.isPending} onSave={save} />

<ConfirmDialog
  open={!!deleting}
  title="Баннер устгах уу?"
  description="Устгасан баннер аппаас шууд алга болно."
  confirmText="Устгах"
  cancelText="Болих"
  loading={$deleteMutation.isPending}
  onConfirm={confirmDelete}
  onCancel={() => (deleting = null)}
/>
