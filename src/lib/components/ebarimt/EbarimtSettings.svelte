<script lang="ts">
  import { toast } from "svelte-french-toast";
  import { RefreshCw } from "@lucide/svelte";
  import { Button } from "$lib/components/ui/button";
  import Badge from "$lib/components/ui/badge/Badge.svelte";
  import { PageHeader } from "$lib/components/ui";
  import { formatPrice, formatDateTime } from "$lib/utils/formatters";
  import {
    createGetEbarimtConfigQuery,
    createUpdateEbarimtConfigMutation,
    createCheckEbarimtStatusMutation,
    createSyncMerchantMutation,
  } from "$lib/queries/restaurants/restaurant-ebarimt-queries";
  import { createGetVatReceiptsQuery, createGetVatReceiptsSummaryQuery } from "$lib/queries/restaurants/restaurant-vat-queries";
  import {
    validateEbarimtForm,
    hasFormDataChanged,
    handleStatusCheckSuccess,
    handleMerchantSyncSuccess,
    handleConfigSaveSuccess,
    initializeFormData,
  } from "$lib/composables/useEbarimt";
  import type { EbarimtConfig, EbarimtConfigUpdate, VatReceiptStatus, VatReceiptType } from "$lib/types/restaurant";

  let { restaurantId }: { restaurantId: string } = $props();

  const DISTRICTS = [
    ["0101", "Баянгол"],
    ["0102", "Баянзүрх"],
    ["0103", "Сүхбаатар"],
    ["0104", "Чингэлтэй"],
    ["0105", "Хан-Уул"],
    ["0106", "Сонгинохайрхан"],
  ];
  const STATUS: Record<VatReceiptStatus, { label: string; tone: "success" | "danger" | "warning" | "neutral" }> = {
    created: { label: "Үүссэн", tone: "success" },
    failed: { label: "Алдаатай", tone: "danger" },
    pending: { label: "Хүлээгдэж байна", tone: "warning" },
    cancelled: { label: "Цуцалсан", tone: "neutral" },
    returned: { label: "Буцаагдсан", tone: "warning" },
  };
  const TYPES: Record<VatReceiptType, string> = { B2C: "Хувь хүн", B2B: "Байгууллага", RETURN: "Буцаалт" };

  const configQuery = createGetEbarimtConfigQuery(restaurantId);
  // shortcut: first 20 receipts only, add Pagination when restaurants need older receipts here
  const receiptsQuery = createGetVatReceiptsQuery({ restaurant_id: restaurantId, page: 1, page_size: 20 });
  const summaryQuery = createGetVatReceiptsSummaryQuery();
  const updateMutation = createUpdateEbarimtConfigMutation();
  const statusMutation = createCheckEbarimtStatusMutation();
  const syncMutation = createSyncMerchantMutation();

  let form = $state<EbarimtConfigUpdate>({ restaurant_tin: "", district_code: "", ebarimt_enabled: false, serves_alcohol: false });
  let original = $state<EbarimtConfigUpdate>({ ...form });
  let loadedFrom: EbarimtConfig | undefined;
  let tab = $state<"config" | "receipts">("config");
  let showSteps = $state(false);

  const config = $derived($configQuery.data);
  const changed = $derived(hasFormDataChanged(form, original));
  const registered = $derived(!!config?.merchant_registered);
  const showReceipts = $derived(!!original.ebarimt_enabled && registered);

  $effect(() => {
    if (config && config !== loadedFrom) {
      loadedFrom = config;
      form = initializeFormData(config);
      original = initializeFormData(config);
    }
  });

  function save() {
    const v = validateEbarimtForm(form);
    if (!v.valid) return toast.error(v.error || "Алдаа гарлаа");
    const wasNotRegistered = !config?.merchant_registered;
    $updateMutation.mutate(
      { restaurantId, data: { ...form } },
      {
        onSuccess: (data) => {
          showSteps = handleConfigSaveSuccess(data, wasNotRegistered);
          original = { ...form };
        },
        onError: (e) => toast.error(`Хадгалахад алдаа гарлаа: ${e.message}`),
      },
    );
  }

  function checkStatus() {
    $statusMutation.mutate(
      { restaurantId },
      { onSuccess: handleStatusCheckSuccess, onError: (e) => toast.error(`Төлөв шалгахад алдаа гарлаа: ${e.message}`) },
    );
  }

  function sync() {
    $syncMutation.mutate(undefined, {
      onSuccess: handleMerchantSyncSuccess,
      onError: (e) => toast.error(`Төлөв шинэчлэхэд алдаа гарлаа: ${e.message}`),
    });
  }
</script>

<div class="flex flex-col gap-6">
  <PageHeader title="E-barimt" description="НӨАТ-ын баримтыг захиалга бүр дээр автоматаар үүсгэх тохиргоо.">
    {#if tab === "config"}
      <Button variant="primary" disabled={!changed || $updateMutation.isPending} on:click={save}>
        {$updateMutation.isPending ? "Хадгалж байна…" : "Хадгалах"}
      </Button>
    {/if}
  </PageHeader>

  {#if showReceipts}
    <div class="q-tabs" role="tablist" aria-label="E-barimt">
      <button type="button" role="tab" aria-selected={tab === "config"} onclick={() => (tab = "config")}>Тохиргоо</button>
      <button type="button" role="tab" aria-selected={tab === "receipts"} onclick={() => (tab = "receipts")}>
        Баримтууд {#if $summaryQuery.data}<span class="q-count bg-sunken text-ink-muted">{$summaryQuery.data.total}</span>{/if}
      </button>
    </div>
  {/if}

  {#if $configQuery.isLoading}
    <div class="flex max-w-[820px] flex-col gap-6">
      <div class="q-skel h-24"></div>
      <div class="q-skel h-56"></div>
    </div>
  {:else if $configQuery.isError}
    <div class="q-notice q-notice--danger" role="alert">
      <p><strong>Тохиргоо ачаалж чадсангүй</strong>{$configQuery.error?.message}</p>
    </div>
  {:else if tab === "config"}
    <div class="flex max-w-[820px] flex-col gap-6">
      {#if !original.ebarimt_enabled}
        <div class="q-notice q-notice--warning">
          <p><strong>E-barimt идэвхгүй байна</strong>Доорх мэдээллийг бөглөөд идэвхжүүлснээр баримт үүсч эхэлнэ.</p>
        </div>
      {/if}

      {#if config?.restaurant_tin && !registered}
        <div class="q-notice q-notice--warning"><div>
          <p>
            <strong>PosAPI-д бүртгэгдээгүй байна</strong>Байгууллагын дугаар ({config.restaurant_tin}) бүртгэлтэй ч PosAPI-д
            бүртгэгдээгүй байна. <a class="text-brand-strong underline" href="https://etax.mta.mn/" target="_blank" rel="noopener noreferrer">etax.mta.mn</a>
            сайтад нэвтэрч, цахим баримтын бүртгэл хэсгээс хүсэлтийг зөвшөөрнө үү. Зөвшөөрөх хүртэл баримт үүсэхгүй.
          </p>
          <div class="mt-3">
            <Button variant="secondary" size="sm" disabled={$syncMutation.isPending} on:click={sync}>
              <RefreshCw size={20} strokeWidth={1.75} />
              {$syncMutation.isPending ? "Шинэчилж байна…" : "Төлөв шинэчлэх"}
            </Button>
          </div>
        </div></div>
      {/if}

      {#if registered}
        <section class="q-card">
          <div class="q-card__body">
            <div class="q-setting">
              <div>
                <b>
                  PosAPI бүртгэл
                  <Badge tone={config?.restaurant_status ? "success" : "warning"}>
                    {config?.restaurant_status ? "Зөвшөөрөгдсөн" : "Хүлээгдэж байна"}
                  </Badge>
                </b>
                <p>
                  {config?.restaurant_status
                    ? "Татварын системд зөвшөөрөгдсөн. Баримт автоматаар үүсгэгдэнэ."
                    : "Хүсэлт илгээгдсэн, татварын системээс зөвшөөрөхийг хүлээж байна."}
                </p>
              </div>
              <Button variant="secondary" size="sm" disabled={$statusMutation.isPending} on:click={checkStatus}>
                {$statusMutation.isPending ? "Шалгаж байна…" : "Төлөв шалгах"}
              </Button>
            </div>
          </div>
        </section>
      {/if}

      {#if (showSteps || registered) && !config?.restaurant_status && !original.ebarimt_enabled}
        <div class="q-notice"><div>
          <p><strong>Дараагийн алхам</strong></p>
          <ol class="mt-2 list-decimal pl-5 text-ink-muted">
            <li><a class="text-brand-strong underline" href="https://etax.mta.mn/" target="_blank" rel="noopener noreferrer">etax.mta.mn</a> хаягаар байгууллагын РД, нууц үгээр нэвтэрнэ үү.</li>
            <li>Хүсэлтүүд хэсгээс Qpick-ийн илгээсэн хүсэлтийг зөвшөөрнө үү.</li>
            <li>"Төлөв шалгах" товчийг дарж бүртгэлээ баталгаажуулна уу.</li>
          </ol>
        </div></div>
      {/if}

      <section class="q-card">
        <div class="q-card__body">
          <div class="q-setting">
            <div>
              <b>E-barimt идэвхжүүлэх</b>
              <p>Идэвхжүүлсэн тохиолдолд захиалга бүр дээр НӨАТ-ын баримт автоматаар үүсгэгдэнэ.</p>
            </div>
            <input class="q-switch" type="checkbox" role="switch" aria-label="E-barimt идэвхжүүлэх" bind:checked={form.ebarimt_enabled} />
          </div>
        </div>
      </section>

      <section class="q-card">
        <div class="q-card__head"><div><h2 class="q-card__title">Байгууллагын мэдээлэл</h2></div></div>
        <div class="q-card__body">
          <div class="grid gap-5">
            <div class="q-row">
              <div class="q-field">
                <label class="q-label" for="eb-reg">Регистрийн дугаар</label>
                <input class="q-input num" id="eb-reg" inputmode="numeric" placeholder="Жишээ нь: 1234567" bind:value={form.restaurant_tin} />
                <span class="q-help">Татварт бүртгэлтэй байгууллагын дугаар</span>
              </div>
              <div class="q-field">
                <label class="q-label" for="eb-dist">Дүүрэг</label>
                <select class="q-select w-full" id="eb-dist" bind:value={form.district_code}>
                  <option value="">Сонгоно уу</option>
                  {#each DISTRICTS as [code, name]}<option value={code}>{code} · {name}</option>{/each}
                  {#if form.district_code && !DISTRICTS.some(([c]) => c === form.district_code)}
                    <option value={form.district_code}>{form.district_code}</option>
                  {/if}
                </select>
                <span class="q-help">Улаанбаатар хотын дүүргийн код</span>
              </div>
            </div>
            <div class="q-setting border-t border-line">
              <div>
                <b>Нийслэлийн татвар 2%</b>
                <p>Архи, согтууруулах ундаа зардаг бол идэвхжүүлнэ үү.</p>
              </div>
              <input class="q-switch" type="checkbox" role="switch" aria-label="Нийслэлийн татвар 2%" bind:checked={form.serves_alcohol} />
            </div>
          </div>
        </div>
      </section>
    </div>
  {:else}
    {@const summary = $summaryQuery.data}
    {#if summary}
      <div class="grid grid-cols-2 gap-4 md:grid-cols-4">
        {#each [["Нийт", summary.total], ["Үүссэн", summary.created], ["Алдаатай", summary.failed], ["Хүлээгдэж байна", summary.pending]] as [label, n]}
          <div class="q-card"><div class="q-card__body"><p class="text-ink-muted">{label}</p><p class="num text-2xl font-semibold text-ink">{n}</p></div></div>
        {/each}
      </div>
    {/if}

    <section class="q-card">
      {#if $receiptsQuery.isLoading}
        <div class="q-card__body flex flex-col gap-3">
          {#each Array(5) as _}<div class="q-skel h-10"></div>{/each}
        </div>
      {:else if $receiptsQuery.isError}
        <div class="q-card__body">
          <div class="q-notice q-notice--danger" role="alert"><p><strong>Баримт ачаалж чадсангүй</strong>{$receiptsQuery.error?.message}</p></div>
        </div>
      {:else if !$receiptsQuery.data?.results.length}
        <div class="q-empty">
          <h3>Баримт хараахан алга</h3>
          <p>Захиалга төлөгдөх бүрт НӨАТ-ын баримт үүсч энд харагдана.</p>
        </div>
      {:else}
        <div class="overflow-x-auto">
          <table class="q-table">
            <thead>
              <tr><th>Захиалга</th><th>Баримтын дугаар</th><th>Төлөв</th><th>Төрөл</th><th class="text-right">Дүн</th><th>Огноо</th></tr>
            </thead>
            <tbody>
              {#each $receiptsQuery.data.results as r (r.id)}
                {@const s = STATUS[r.status] ?? { label: r.status, tone: "neutral" }}
                <tr>
                  <td class="num">#{r.order_code || r.order_id}</td>
                  <td class="num text-ink-muted">{r.receipt_id || "—"}</td>
                  <td>
                    <Badge tone={s.tone}>{s.label}</Badge>
                    {#if r.status === "failed" && r.error_message}
                      <div class="mt-1 max-w-[260px] truncate text-ink-subtle" title={r.error_message}>{r.error_message}</div>
                    {/if}
                  </td>
                  <td><Badge plain>{TYPES[r.receipt_type] ?? r.receipt_type}</Badge></td>
                  <td class="num text-right">{formatPrice(r.order_total)}</td>
                  <td class="text-ink-muted">{formatDateTime(r.receipt_date || r.created_at)}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {/if}
    </section>
  {/if}
</div>
