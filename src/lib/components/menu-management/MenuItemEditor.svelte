<script lang="ts">
  // design/screens/item-editor.html: one form for add and edit.
  import { goto } from "$app/navigation";
  import { base } from "$app/paths";
  import { X, Trash2, Plus, ImagePlus } from "@lucide/svelte";
  import { Button } from "$lib/components/ui/button";
  import { PageHeader, Thumb } from "$lib/components/ui";
  import type { MenuItem, MenuItemVariant } from "$lib/types/menu";
  import {
    createAddMenuItemMutation,
    createUpdateMenuItemMutation,
    createGetCategoriesQuery,
  } from "$lib/queries/menu-queries";
  import { menuItemFormSchema, uploadImages } from "$lib/utils/menu-management";
  import { formatPrice, formatDateTime } from "$lib/utils/formatters";

  let { item = null, restaurantId }: { item?: MenuItem | null; restaurantId: number | string } = $props();

  const addMutation = createAddMenuItemMutation();
  const updateMutation = createUpdateMenuItemMutation();
  const categoriesQuery = createGetCategoriesQuery();

  let form = $state({
    name: item?.name ?? "",
    description: item?.description ?? "",
    price: Number(item?.price ?? 0) || 0,
    container_price: Number(item?.container_price ?? 0) || 0,
    calories: Number(item?.meta_data?.calories ?? 0) || 0,
    ingredients: [...(item?.meta_data?.ingredients ?? [])] as string[],
    has_variants: item?.meta_data?.has_variants ?? false,
    variants: (item?.meta_data?.variants ?? []).map((v) => ({ ...v })) as MenuItemVariant[],
    is_available: item?.is_available ?? true,
    is_emphasized: item?.is_emphasized ?? false,
    categories: [...(item?.categories ?? [])] as number[],
  });
  let keptUrls = $state<string[]>([...(item?.img_urls ?? [])]);
  let files = $state<{ file: File; url: string }[]>([]);
  let ingredient = $state("");
  let errors = $state<Record<string, string>>({});
  let uploading = $state(false);
  let saving = $derived(uploading || $addMutation.isPending || $updateMutation.isPending);
  let title = $derived(item ? item.name : "Хоол нэмэх");
  let previewSrc = $derived(keptUrls[0] ?? files[0]?.url);

  function toggleCategory(id: number) {
    form.categories = form.categories.includes(id)
      ? form.categories.filter((c) => c !== id)
      : [...form.categories, id];
  }

  function addIngredient(e: KeyboardEvent) {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const v = ingredient.trim();
    if (v && !form.ingredients.includes(v)) form.ingredients = [...form.ingredients, v];
    ingredient = "";
  }

  function toggleVariants() {
    form.has_variants = !form.has_variants;
    form.variants = form.has_variants ? [{ name: "", price: form.price, is_default: true }] : [];
  }

  function removeVariant(i: number) {
    const wasDefault = form.variants[i].is_default;
    form.variants = form.variants.filter((_, j) => j !== i);
    if (wasDefault && form.variants[0]) form.variants[0].is_default = true;
  }

  function pickFiles(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    files = [...files, ...Array.from(input.files ?? []).map((file) => ({ file, url: URL.createObjectURL(file) }))];
    input.value = "";
  }

  function removeFile(i: number) {
    URL.revokeObjectURL(files[i].url);
    files = files.filter((_, j) => j !== i);
  }

  async function save(e: SubmitEvent) {
    e.preventDefault();
    const parsed = menuItemFormSchema.safeParse({
      ...form,
      meta_data: {
        calories: form.calories,
        ingredients: form.ingredients,
        has_variants: form.has_variants,
        variants: form.variants,
      },
    });
    if (!parsed.success) {
      errors = Object.fromEntries(parsed.error.issues.map((i) => [i.path.join("."), i.message]));
      return;
    }
    errors = {};
    uploading = true;
    let img_urls: string[];
    try {
      img_urls = [...keptUrls, ...(await uploadImages(files.map((f) => f.file)))];
    } catch (err) {
      errors = { img_urls: err instanceof Error ? err.message : "Зураг оруулж чадсангүй." };
      return;
    } finally {
      uploading = false;
    }
    const payload = {
      ...parsed.data,
      container_price: form.container_price,
      is_emphasized: form.is_emphasized,
      img_urls,
      restaurant: Number(restaurantId),
    };
    const done = { onSuccess: () => goto(`${base}/menu`) };
    if (item) $updateMutation.mutate({ ...payload, id: item.id } as never, done);
    else $addMutation.mutate(payload, done);
  }

  const err = (k: string) => errors[k] || errors[`meta_data.${k}`];
</script>

<div class="grid gap-6">
  <PageHeader
    {title}
    description={item ? `Сүүлд шинэчилсэн: ${formatDateTime(item.updated_at)}` : "Цэсэнд шинэ хоол нэмнэ."}
    crumbs={[{ label: "Хоолнууд", href: "/menu" }, { label: title }]}
  >
    <Button variant="ghost" href="{base}/menu">Цуцлах</Button>
    <Button type="submit" form="item-editor" disabled={saving}>
      {saving ? "Хадгалж байна…" : "Хадгалах"}
    </Button>
  </PageHeader>

  <form id="item-editor" class="flex flex-wrap items-start gap-6" onsubmit={save} novalidate>
    <div class="grid min-w-0 gap-6" style="flex: 999 1 560px">
      <section class="q-card">
        <div class="q-card__head"><h2 class="q-card__title">Үндсэн мэдээлэл</h2></div>
        <div class="q-card__body grid gap-5">
          <div class="q-field">
            <label class="q-label" for="e-name">Хоолны нэр</label>
            <input class="q-input" id="e-name" bind:value={form.name} aria-invalid={!!err("name")} />
            {#if err("name")}<span class="q-error">{err("name")}</span>{/if}
          </div>
          <div class="q-field">
            <label class="q-label" for="e-desc">Тайлбар</label>
            <textarea class="q-textarea" id="e-desc" bind:value={form.description} aria-invalid={!!err("description")}></textarea>
            {#if err("description")}<span class="q-error">{err("description")}</span>
            {:else}<span class="q-help">Цэсэнд хоолны нэрийн доор харагдана.</span>{/if}
          </div>
          <div class="q-row">
            <div class="q-field">
              <label class="q-label" for="e-price">Үнэ</label>
              <div class="q-affix">
                <input class="q-input num" id="e-price" type="number" min="0" step="100" bind:value={form.price} aria-invalid={!!err("price")} />
                <span class="q-affix__end">₮</span>
              </div>
              {#if err("price")}<span class="q-error">{err("price")}</span>{/if}
            </div>
            <div class="q-field">
              <label class="q-label" for="e-box">Савны үнэ <small>· заавал биш</small></label>
              <div class="q-affix">
                <input class="q-input num" id="e-box" type="number" min="0" bind:value={form.container_price} />
                <span class="q-affix__end">₮</span>
              </div>
              <span class="q-help">Авч явах захиалгад нэмэгдэнэ.</span>
            </div>
          </div>
        </div>
      </section>

      <section class="q-card">
        <div class="q-card__head">
          <div>
            <h2 class="q-card__title">Ангилал</h2>
            <p class="q-card__meta">Цэсэнд энэ ангилал дотор харагдана</p>
          </div>
        </div>
        <div class="q-card__body grid gap-2">
          {#if $categoriesQuery.isLoading}
            <div class="q-skel h-9 w-2/3"></div>
          {:else}
            <div class="q-chips">
              {#each $categoriesQuery.data ?? [] as c (c.id)}
                <button class="q-chip" type="button" aria-pressed={form.categories.includes(c.id)} onclick={() => toggleCategory(c.id)}>{c.name}</button>
              {/each}
              <a class="q-chip" href="{base}/menu/categories" style="text-decoration: none; border-style: dashed">Ангилал нэмэх</a>
            </div>
          {/if}
          {#if err("categories")}<span class="q-error">{err("categories")}</span>{/if}
        </div>
      </section>

      <section class="q-card">
        <div class="q-card__head"><h2 class="q-card__title">Тэжээллэг чанар</h2></div>
        <div class="q-card__body grid gap-5">
          <div class="q-row">
            <div class="q-field">
              <label class="q-label" for="e-kcal">Калори <small>· заавал биш</small></label>
              <div class="q-affix">
                <input class="q-input num" id="e-kcal" type="number" min="0" bind:value={form.calories} />
                <span class="q-affix__end">ккал</span>
              </div>
            </div>
            <div></div>
          </div>
          <div class="q-field">
            <label class="q-label" for="e-ing">Орц</label>
            <div class="flex min-h-10 flex-wrap items-center gap-2 rounded-sm border border-line-strong bg-surface p-1">
              {#each form.ingredients as ing, i (ing)}
                <span class="q-badge q-badge--plain text-ink" style="height: 32px; padding: 0 6px 0 12px; font-size: 14px">
                  {ing}
                  <button type="button" class="q-btn q-btn--ghost q-btn--icon" style="width: 24px; height: 24px; border-radius: 999px" aria-label="{ing} хасах" onclick={() => (form.ingredients = form.ingredients.filter((_, j) => j !== i))}>
                    <X size={16} strokeWidth={1.75} />
                  </button>
                </span>
              {/each}
              <input id="e-ing" class="h-[30px] min-w-0 flex-[1_1_160px] bg-transparent px-2 outline-none" placeholder="Орц бичээд Enter дарна" bind:value={ingredient} onkeydown={addIngredient} />
            </div>
            {#if err("ingredients")}<span class="q-error">{err("ingredients")}</span>{/if}
          </div>
        </div>
      </section>

      <section class="q-card">
        <div class="q-card__head">
          <div>
            <h2 class="q-card__title">Хувилбар</h2>
            <p class="q-card__meta">Хэмжээ, порцоор өөр үнэтэй бол</p>
          </div>
          <input class="q-switch" type="checkbox" role="switch" aria-label="Хувилбартай" checked={form.has_variants} onchange={toggleVariants} />
        </div>
        {#if form.has_variants}
          <div class="q-card__body grid gap-4">
            {#each form.variants as v, i (i)}
              <div class="grid items-end gap-3" style="grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr) 40px">
                <div class="q-field">
                  <label class="q-label" for="v{i}n">Нэр</label>
                  <input class="q-input" id="v{i}n" bind:value={v.name} placeholder="Жишээ нь: Том" />
                </div>
                <div class="q-field">
                  <label class="q-label" for="v{i}p">Үнэ</label>
                  <div class="q-affix">
                    <input class="q-input num" id="v{i}p" type="number" min="0" bind:value={v.price} />
                    <span class="q-affix__end">₮</span>
                  </div>
                </div>
                <Button variant="danger-ghost" icon type="button" aria-label="{v.name || 'Хувилбар'} устгах" on:click={() => removeVariant(i)}>
                  <Trash2 size={20} strokeWidth={1.75} />
                </Button>
              </div>
            {/each}
            {#if err("variants")}<span class="q-error">{err("variants")}</span>{/if}
            <div>
              <Button variant="ghost" size="sm" type="button" on:click={() => (form.variants = [...form.variants, { name: "", price: 0, is_default: form.variants.length === 0 }])}>
                <Plus size={20} strokeWidth={1.75} /> Хувилбар нэмэх
              </Button>
            </div>
          </div>
        {/if}
      </section>
    </div>

    <div class="grid min-w-0 gap-6" style="flex: 1 1 320px">
      <section class="q-card">
        <div class="q-card__head"><h2 class="q-card__title">Зураг</h2></div>
        <div class="q-card__body grid gap-3">
          {#if keptUrls.length || files.length}
            <div class="grid grid-cols-3 gap-2">
              {#each keptUrls as url (url)}
                <div class="relative aspect-square overflow-hidden rounded-md border border-line">
                  <img src={url} alt="" class="h-full w-full object-cover" />
                  <button type="button" class="q-btn q-btn--secondary q-btn--icon q-btn--sm absolute right-1 top-1" aria-label="Зураг хасах" onclick={() => (keptUrls = keptUrls.filter((u) => u !== url))}>
                    <X size={16} strokeWidth={1.75} />
                  </button>
                </div>
              {/each}
              {#each files as f, i (f.url)}
                <div class="relative aspect-square overflow-hidden rounded-md border border-line">
                  <img src={f.url} alt="" class="h-full w-full object-cover" />
                  <button type="button" class="q-btn q-btn--secondary q-btn--icon q-btn--sm absolute right-1 top-1" aria-label="Зураг хасах" onclick={() => removeFile(i)}>
                    <X size={16} strokeWidth={1.75} />
                  </button>
                </div>
              {/each}
            </div>
          {/if}
          <label class="q-drop" style={keptUrls.length || files.length ? "" : "aspect-ratio: 1; min-height: 0"}>
            <ImagePlus aria-hidden="true" />
            <strong>Зураг оруулах</strong>
            Дарж сонгоно уу<br />JPG, PNG · 1:1 · 5MB хүртэл
            <input type="file" accept="image/png,image/jpeg" multiple hidden onchange={pickFiles} />
          </label>
          {#if errors.img_urls}<span class="q-error">{errors.img_urls}</span>{/if}
        </div>
      </section>

      <section class="q-card">
        <div class="q-card__head"><h2 class="q-card__title">Төлөв</h2></div>
        <div class="q-card__body">
          <div class="q-setting">
            <div><b>Идэвхтэй</b><p>Цэсэнд харагдаж, захиалга авна</p></div>
            <input class="q-switch" type="checkbox" role="switch" aria-label="Идэвхтэй" bind:checked={form.is_available} />
          </div>
          <div class="q-setting">
            <div><b>Онцлох</b><p>Хэрэглэгчийн аппын нүүрэнд гарна</p></div>
            <input class="q-switch" type="checkbox" role="switch" aria-label="Онцлох" bind:checked={form.is_emphasized} />
          </div>
        </div>
      </section>

      <section class="q-card">
        <div class="q-card__head">
          <div>
            <h2 class="q-card__title">Цэсэнд ингэж харагдана</h2>
            <p class="q-card__meta">Хэрэглэгчийн QR цэс</p>
          </div>
        </div>
        <div class="q-card__body">
          <div class="flex items-center gap-3 rounded-md border border-line p-3">
            <Thumb name={form.name || "Хоол"} src={previewSrc} size="lg" />
            <div class="min-w-0 flex-1">
              <b class="block">{form.name || "Хоолны нэр"}</b>
              <span class="q-table__sub line-clamp-2">{form.description}</span>
              <b class="num mt-1 block">{formatPrice(form.price)}</b>
            </div>
            <span class="q-btn q-btn--primary q-btn--icon q-btn--sm rounded-full" aria-hidden="true"><Plus size={16} strokeWidth={1.75} /></span>
          </div>
        </div>
      </section>
    </div>
  </form>
</div>
