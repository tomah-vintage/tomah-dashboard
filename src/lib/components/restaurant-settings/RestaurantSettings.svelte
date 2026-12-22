<script lang="ts">
  // Restaurant settings: general, location, hours, payment. One PUT for all tabs.
  import { ImagePlus } from "@lucide/svelte";
  import toast from "svelte-french-toast";
  import { Button } from "$lib/components/ui/button";
  import { PageHeader } from "$lib/components/ui";
  import MapLocationPicker from "$lib/components/ui/MapLocationPicker.svelte";
  import { createGetRestaurantByIdQuery } from "$lib/queries/restaurants/restaurant-list-queries";
  import { createPatchRestaurantMutation } from "$lib/queries/restaurants/restaurant-update-queries";
  import { uploadImage } from "$lib/utils/image-upload";

  let { restaurantId }: { restaurantId: string } = $props();

  // Shape the API actually returns (core RestaurantSerializer); the shared Restaurant type differs.
  type OpenHour = { day_of_week: number; opening_time: string; closing_time: string };
  type ApiRestaurant = {
    name: string;
    address: string | null;
    logo: string | null;
    latitude: string | number | null;
    longitude: string | number | null;
    open_hours?: OpenHour[];
    takeout_container_price?: string;
    bonum_api_key?: string;
  };
  type Day = { open: boolean; from: string; to: string };

  const DAYS = ["Даваа", "Мягмар", "Лхагва", "Пүрэв", "Баасан", "Бямба", "Ням"]; // API day_of_week 0 = Даваа
  const tabs = [
    { id: "general", label: "Ерөнхий" },
    { id: "location", label: "Байршил" },
    { id: "hours", label: "Ажлын цаг" },
    { id: "payment", label: "Төлбөр" },
  ];

  const restaurantQuery = createGetRestaurantByIdQuery(restaurantId);
  const saveMutation = createPatchRestaurantMutation();

  let tab = $state("general");
  let name = $state("");
  let address = $state("");
  let containerPrice = $state("0");
  let logo = $state<string | null>(null);
  let logoFile = $state<File | null>(null);
  let logoPreview = $state("");
  let lat = $state(47.9143);
  let lng = $state(106.9167);
  let days = $state<Day[]>([]);
  let bonumKey = $state("");
  let bonumSecret = $state("");
  let currentBonumKey = $state("");
  let nameError = $state("");
  let loadedFor: unknown = null;

  $effect(() => {
    const r = $restaurantQuery.data as unknown as ApiRestaurant | undefined;
    if (!r || r === loadedFor) return;
    loadedFor = r;
    name = r.name ?? "";
    address = r.address ?? "";
    containerPrice = r.takeout_container_price ?? "0";
    logo = r.logo;
    if (r.latitude != null) lat = Number(r.latitude);
    if (r.longitude != null) lng = Number(r.longitude);
    currentBonumKey = r.bonum_api_key ?? "";
    days = DAYS.map((_, i) => {
      const h = r.open_hours?.find((o) => o.day_of_week === i);
      return h
        ? { open: true, from: h.opening_time.slice(0, 5), to: h.closing_time.slice(0, 5) }
        : { open: false, from: "10:00", to: "22:00" };
    });
  });

  function pickLogo(e: Event) {
    const f = (e.currentTarget as HTMLInputElement).files?.[0];
    if (!f) return;
    if (f.size > 2 * 1024 * 1024) return toast.error("Лого 2MB-аас ихгүй байна.");
    logoFile = f;
    if (logoPreview) URL.revokeObjectURL(logoPreview);
    logoPreview = URL.createObjectURL(f);
  }

  function copyMonday() {
    days = days.map((d, i) => (i === 0 ? d : { ...days[0] }));
  }

  async function save() {
    if (!name.trim()) {
      tab = "general";
      nameError = "Рестораны нэр оруулна уу.";
      return;
    }
    if (days.some((d) => d.open && (!d.from || !d.to))) {
      tab = "hours";
      return toast.error("Ажиллах өдрийн нээх, хаах цагийг оруулна уу.");
    }
    if (!!bonumKey !== !!bonumSecret) {
      tab = "payment";
      return toast.error("Terminal ID болон App Secret-ийг хамт оруулна уу.");
    }
    try {
      const uploadedLogo = logoFile ? await uploadImage(logoFile) : logo;
      const data: Record<string, unknown> = {
        name: name.trim(),
        address: address.trim(),
        latitude: Number(lat.toFixed(6)),
        longitude: Number(lng.toFixed(6)),
        takeout_container_price: containerPrice || "0",
        logo: uploadedLogo,
        open_hours: days.flatMap((d, i) =>
          d.open ? [{ day_of_week: i, opening_time: d.from, closing_time: d.to }] : [],
        ),
        ...(bonumKey && { bonum_api_key: bonumKey, bonum_secret_key: bonumSecret }),
      };
      await $saveMutation.mutateAsync({ id: restaurantId, data: data as never });
      logo = uploadedLogo;
      logoFile = null;
      bonumKey = bonumSecret = "";
      toast.success("Тохиргоо хадгалагдлаа");
    } catch (e) {
      toast.error(`Хадгалж чадсангүй. ${(e as Error).message ?? ""}`);
    }
  }
</script>

<PageHeader title="Тохиргоо" description="Рестораны мэдээлэл, байршил, ажлын цаг, төлбөрийн тохиргоо.">
  <Button on:click={save} disabled={$saveMutation.isPending || !$restaurantQuery.data}>
    {$saveMutation.isPending ? "Хадгалж байна…" : "Хадгалах"}
  </Button>
</PageHeader>

<div class="q-tabs" role="tablist" aria-label="Тохиргооны хэсэг">
  {#each tabs as t}
    <button type="button" role="tab" aria-selected={tab === t.id} onclick={() => (tab = t.id)}>{t.label}</button>
  {/each}
</div>

{#if $restaurantQuery.isLoading}
  <div class="q-card grid gap-4 p-6">
    {#each [1, 2, 3] as _}<div class="q-skel h-11"></div>{/each}
  </div>
{:else if $restaurantQuery.isError || !$restaurantQuery.data}
  <div class="q-notice q-notice--danger" role="alert">
    <p><strong>Тохиргоо ачаалж чадсангүй</strong>Хуудсаа дахин ачаална уу.</p>
  </div>
{:else if tab === "general"}
  <div class="flex flex-wrap items-start gap-6">
    <section class="q-card min-w-0 flex-[2_1_480px]">
      <div class="q-card__head"><h2 class="q-card__title">Рестораны мэдээлэл</h2></div>
      <div class="q-card__body grid gap-5">
        <div class="q-field">
          <label class="q-label" for="s-name">Рестораны нэр</label>
          <input class="q-input" id="s-name" bind:value={name} aria-invalid={!!nameError} oninput={() => (nameError = "")} />
          {#if nameError}<span class="q-error" role="alert">{nameError}</span>{/if}
        </div>
        <div class="q-field">
          <label class="q-label" for="s-addr">Хаяг</label>
          <textarea class="q-textarea" id="s-addr" placeholder="Дүүрэг, хороо, гудамж, байр, орц" bind:value={address}></textarea>
          <span class="q-help">Хэрэглэгчийн аппад рестораны нэрийн доор харагдана.</span>
        </div>
        <div class="q-field">
          <label class="q-label" for="s-container">Савны үнэ</label>
          <div class="q-affix">
            <input class="q-input num" id="s-container" inputmode="numeric" bind:value={containerPrice} />
            <span class="q-affix__end">₮</span>
          </div>
          <span class="q-help">Авч явах захиалгын хоол бүрт нэмэгдэнэ.</span>
        </div>
      </div>
    </section>
    <section class="q-card min-w-0 flex-[1_1_260px]">
      <div class="q-card__head">
        <div><h2 class="q-card__title">Лого</h2><p class="q-card__meta">Хажуугийн цэс, аппад харагдана</p></div>
      </div>
      <div class="q-card__body grid gap-3">
        {#if logoPreview || logo}
          <img src={logoPreview || logo} alt="Лого" class="aspect-square w-full rounded-md border border-line object-cover" />
        {/if}
        <label class="q-drop" style={logoPreview || logo ? "" : "aspect-ratio: 1; min-height: 0"}>
          <ImagePlus aria-hidden="true" />
          <strong>{logoPreview || logo ? "Лого солих" : "Лого оруулах"}</strong>
          PNG, JPG · 1:1 · 2MB хүртэл
          <input type="file" accept="image/png,image/jpeg" hidden onchange={pickLogo} />
        </label>
      </div>
    </section>
  </div>
{:else if tab === "location"}
  <section class="q-card">
    <div class="q-card__head">
      <div><h2 class="q-card__title">Байршил</h2><p class="q-card__meta">Хэрэглэгч ойр байгаа ресторанаа олоход ашиглана</p></div>
    </div>
    <div class="q-card__body">
      <MapLocationPicker latitude={lat} longitude={lng} onLocationChange={(a, b) => ((lat = a), (lng = b))} />
    </div>
  </section>
{:else if tab === "hours"}
  <section class="q-card">
    <div class="q-card__head">
      <div><h2 class="q-card__title">Ажлын цаг</h2><p class="q-card__meta">Хаалттай үед QR цэсээр захиалга авахгүй</p></div>
      <Button variant="ghost" size="sm" on:click={copyMonday}>Даваагийн цагийг бүгдэд хуулах</Button>
    </div>
    <div class="q-card__body">
      {#each days as d, i}
        <div class="flex flex-wrap items-center gap-x-5 gap-y-3 py-3 {i ? 'border-t border-line' : ''}">
          <b class="w-22">{DAYS[i]}</b>
          <input class="q-switch" type="checkbox" role="switch" aria-label="{DAYS[i]} ажиллана" bind:checked={d.open} />
          {#if d.open}
            <div class="flex items-center gap-2">
              <input class="q-input num w-32" type="time" aria-label="{DAYS[i]} нээх цаг" bind:value={d.from} />
              <span class="text-ink-muted">–</span>
              <input class="q-input num w-32" type="time" aria-label="{DAYS[i]} хаах цаг" bind:value={d.to} />
            </div>
          {:else}
            <span class="text-ink-muted">Амарна</span>
          {/if}
        </div>
      {/each}
    </div>
  </section>
{:else}
  <section class="q-card">
    <div class="q-card__head">
      <div><h2 class="q-card__title">Bonum төлбөр</h2><p class="q-card__meta">Аппаар төлбөр авахад ашиглана</p></div>
    </div>
    <div class="q-card__body grid gap-5">
      {#if currentBonumKey}
        <div class="q-field">
          <span class="q-label">Одоогийн Terminal ID</span>
          <input class="q-input num" value={currentBonumKey} disabled />
        </div>
      {/if}
      <div class="q-notice q-notice--warning">
        <p><strong>App Secret-ийг дахин харах боломжгүй</strong>Хадгалсны дараа нуугдана. Шинэчлэхдээ хоёр талбарыг хамт бөглөнө.</p>
      </div>
      <div class="q-row">
        <div class="q-field">
          <label class="q-label" for="s-bonum-key">Terminal ID</label>
          <input class="q-input" id="s-bonum-key" autocomplete="off" bind:value={bonumKey} />
        </div>
        <div class="q-field">
          <label class="q-label" for="s-bonum-secret">App Secret</label>
          <input class="q-input" id="s-bonum-secret" type="password" autocomplete="new-password" bind:value={bonumSecret} />
        </div>
      </div>
    </div>
  </section>
{/if}
