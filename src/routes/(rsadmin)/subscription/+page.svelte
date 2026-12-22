<script lang="ts">
  import { FileText } from "@lucide/svelte";
  import Badge from "$lib/components/ui/badge/Badge.svelte";
  import { PageHeader } from "$lib/components/ui";
  import { formatPrice, formatDate, formatNumber } from "$lib/utils/formatters";
  import { createGetMySubscriptionQuery } from "$lib/queries/restaurants/restaurant-subscription-queries";
  import type { RestaurantSubscription, SubscriptionInvoice } from "$lib/types/restaurant";

  const subscriptionQuery = createGetMySubscriptionQuery();
  const sub = $derived($subscriptionQuery.data?.subscription);

  type Tone = "success" | "warning" | "danger" | "info" | "neutral";
  function planStatus(s: RestaurantSubscription): { label: string; tone: Tone } {
    const st = s.status.toLowerCase();
    if (s.is_expired || st === "expired" || st === "canceled") return { label: "Хугацаа дууссан", tone: "danger" };
    if (st === "past_due") return { label: "Төлбөр хэтэрсэн", tone: "danger" };
    if (st === "trial") return { label: "Туршилт", tone: "info" };
    if (s.is_due_soon) return { label: "Дуусах дөхсөн", tone: "warning" };
    return { label: "Идэвхтэй", tone: "success" };
  }
  function invoiceStatus(i: SubscriptionInvoice): { label: string; tone: Tone } {
    if (i.status === "paid") return { label: "Төлөгдсөн", tone: "success" };
    if (i.is_overdue) return { label: "Хугацаа хэтэрсэн", tone: "danger" };
    return { label: "Төлөгдөөгүй", tone: "warning" };
  }
  const DAY = 86_400_000;
  const totalDays = $derived(sub ? Math.max(1, Math.round((+new Date(sub.end_date) - +new Date(sub.start_date)) / DAY)) : 1);
  const leftDays = $derived(sub ? Math.max(0, sub.days_until_expiry) : 0);
  const pct = $derived(Math.min(100, (leftDays / totalDays) * 100));
  const invoices = $derived(sub?.recent_invoices ?? sub?.invoice_history ?? (sub?.latest_invoice ? [sub.latest_invoice] : []));
</script>

<svelte:head>
  <title>Багц ба төлбөр | Qpick</title>
</svelte:head>

<div class="flex flex-col gap-6">
  <PageHeader title="Багц ба төлбөр" description="Tomah-ийн багц, хугацаа, төлбөрийн түүх." />

  {#if $subscriptionQuery.isLoading}
    <div class="flex flex-wrap gap-6">
      <div class="q-skel h-72 min-w-0 flex-[2_1_520px]"></div>
      <div class="q-skel h-72 min-w-0 flex-[1_1_300px]"></div>
    </div>
  {:else if $subscriptionQuery.isError}
    <div class="q-notice q-notice--danger" role="alert">
      <p><strong>Багцын мэдээлэл ачаалж чадсангүй</strong>{$subscriptionQuery.error?.message}</p>
    </div>
  {:else if !sub}
    <section class="q-card">
      <div class="q-empty">
        <h3>Идэвхтэй багц алга</h3>
        <p>{$subscriptionQuery.data?.message || "Багц идэвхжмэгц хугацаа, төлбөрийн мэдээлэл энд харагдана."}</p>
      </div>
    </section>
  {:else}
    {@const status = planStatus(sub)}
    {#if sub.cancel_at_period_end}
      <div class="q-notice q-notice--warning">
        <p><strong>Багц цуцлагдана</strong>Таны багц {formatDate(sub.end_date)}-нд дуусаад сунгагдахгүй.</p>
      </div>
    {/if}

    <div class="flex flex-wrap items-stretch gap-6">
      <section class="q-card min-w-0 flex-[2_1_520px]">
        <div class="q-card__head">
          <div><h2 class="q-card__title">Одоогийн багц</h2></div>
          <Badge tone={status.tone}>{status.label}</Badge>
        </div>
        <div class="q-card__body grid gap-6">
          <div class="flex flex-wrap items-end justify-between gap-4">
            <div>
              <b class="block text-[28px] leading-[34px]">{sub.plan.name}</b>
              {#if sub.plan.description}<span class="muted">{sub.plan.description}</span>{/if}
            </div>
            <div class="text-right">
              <span class="num text-[32px] font-bold leading-[38px]">{formatPrice(sub.plan.price)}</span>
              <span class="muted"> / {sub.plan.interval === "yearly" ? "жил" : "сар"}</span>
            </div>
          </div>
          <div>
            <div class="mb-2 flex justify-between gap-3">
              <b>{formatNumber(leftDays)} хоног үлдсэн</b>
              <span class="muted num">{formatNumber(totalDays)} хоногоос</span>
            </div>
            <div class="h-2 rounded bg-sunken">
              <div
                class="h-2 rounded {status.tone === 'success' ? 'bg-success' : status.tone === 'warning' ? 'bg-warning' : 'bg-danger'}"
                style="width: {pct}%"
              ></div>
            </div>
          </div>
          <div class="q-row gap-4">
            <div><span class="q-label block text-ink-muted">Эхэлсэн</span><b class="num">{formatDate(sub.start_date)}</b></div>
            <div><span class="q-label block text-ink-muted">Дуусах</span><b class="num">{formatDate(sub.end_date)}</b></div>
          </div>
        </div>
      </section>

      <section class="q-card min-w-0 flex-[1_1_300px]">
        <div class="q-card__head"><div><h2 class="q-card__title">Төлбөрийн хураангуй</h2></div></div>
        <div class="q-card__body">
          <div class="flex justify-between gap-3 py-3">
            <span class="muted">Нийт төлсөн</span><b class="num">{formatPrice(sub.payment_summary.total_paid)}</b>
          </div>
          <div class="flex justify-between gap-3 border-t border-line py-3">
            <span class="muted">Үлдэгдэл</span>
            <b class="num" class:text-danger={sub.payment_summary.outstanding_amount > 0}>{formatPrice(sub.payment_summary.outstanding_amount)}</b>
          </div>
          <div class="flex justify-between gap-3 border-t border-line py-3">
            <span class="muted">Хугацаа хэтэрсэн</span>
            <b class="num" class:text-danger={sub.payment_summary.overdue_invoices_count > 0}>{sub.payment_summary.overdue_invoices_count} нэхэмжлэх</b>
          </div>
        </div>
      </section>
    </div>

    <section class="q-card">
      <div class="q-card__head"><div><h2 class="q-card__title">Нэхэмжлэх</h2><p class="q-card__meta">Төлбөрийн түүх</p></div></div>
      {#if invoices.length}
        <div class="overflow-x-auto">
          <table class="q-table">
            <thead><tr><th>Дугаар</th><th class="text-right">Дүн</th><th>Төлөх огноо</th><th>Төлөв</th></tr></thead>
            <tbody>
              {#each invoices as inv (inv.id)}
                {@const s = invoiceStatus(inv)}
                <tr>
                  <td class="num">{inv.invoice_number}</td>
                  <td class="num text-right">{formatPrice(inv.amount_due)}</td>
                  <td class="num text-ink-muted">{formatDate(inv.due_date)}</td>
                  <td><Badge tone={s.tone}>{s.label}</Badge></td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {:else}
        <div class="q-empty">
          <span class="q-empty__icon"><FileText size={20} strokeWidth={1.75} /></span>
          <h3>Нэхэмжлэх хараахан алга</h3>
          <p>Нэхэмжлэх үүсмэгц энд харагдана.</p>
        </div>
      {/if}
    </section>
  {/if}
</div>
