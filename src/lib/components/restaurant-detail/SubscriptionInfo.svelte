<script lang="ts">
  import {
    CreditCard,
    Clock,
    AlertCircle,
    CheckCircle,
    XCircle,
  } from "@lucide/svelte";
  import { Button } from "$lib/components/ui/button";
  import CircularLoader from "$lib/components/ui/CircularLoader.svelte";
  import {
    formatRevenue,
    formatDate,
    getSubscriptionStatusColor,
    getSubscriptionStatusLabel,
  } from "$lib/utils/restaurant-detail";
  import type { AdminRestaurantDetail } from "$lib/types/restaurant";
  import type { TanStackMutation } from "$lib/types/tanstack";

  export let restaurant: AdminRestaurantDetail;
  export let onActivate: () => void;
  export let onDeactivate: () => void;
  export let activateSubscriptionMutation: TanStackMutation<any, any, any>;
  export let deactivateSubscriptionMutation: TanStackMutation<any, any, any>;
</script>

<div class="lg:col-span-2 bg-surface rounded-lg border border-line p-6">
  <div class="flex items-center justify-between mb-6">
    <h2 class="text-2xl font-bold flex items-center text-ink">
      <CreditCard class="w-7 h-7 mr-3 text-ink-muted" />
      Захиалгын төлөвийн мэдээлэл
    </h2>
    {#if restaurant.subscription}
      <div class="flex items-center gap-3">
        <span
          class="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold {getSubscriptionStatusColor(
            restaurant.subscription.status,
          )}"
        >
          {getSubscriptionStatusLabel(restaurant.subscription.status)}
        </span>
        <div class="flex gap-2">
          {#if restaurant.subscription.status !== "active"}
            <Button
              on:click={onActivate}
              disabled={$activateSubscriptionMutation.isPending}
              size="sm"
              variant="secondary"
              class="flex items-center gap-2 text-success hover:text-success hover:bg-success-soft border-success"
            >
              {#if $activateSubscriptionMutation.isPending}
                <CircularLoader size="xs" color="green" />
              {:else}
                <CheckCircle class="w-4 h-4" />
              {/if}
              Идэвхжүүлэх
            </Button>
          {/if}
          {#if restaurant.subscription.status === "active"}
            <Button
              on:click={onDeactivate}
              disabled={$deactivateSubscriptionMutation.isPending}
              size="sm"
              variant="secondary"
              class="flex items-center gap-2 text-danger hover:text-danger hover:bg-danger-soft border-danger"
            >
              {#if $deactivateSubscriptionMutation.isPending}
                <CircularLoader size="xs" color="red" />
              {:else}
                <XCircle class="w-4 h-4" />
              {/if}
              Идэвхгүй болгох
            </Button>
          {/if}
        </div>
      </div>
    {:else}
      <span
        class="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold bg-sunken text-ink"
      >
        Захиалгын төлөв байхгүй
      </span>
    {/if}
  </div>

  {#if restaurant.subscription}
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <!-- Plan Details -->
      <div class="bg-sunken rounded-lg p-5 border border-line">
        <h3 class="text-sm font-semibold text-ink mb-4">
          Төлөвлөгөөний мэдээлэл
        </h3>
        <div class="space-y-3">
          <div>
            <p class="text-[13px] text-ink-muted">Төлөвлөгөө</p>
            <p class="text-lg font-bold text-ink">
              {restaurant.subscription.plan.name}
            </p>
          </div>
          <div>
            <p class="text-[13px] text-ink-muted">Үнэ</p>
            <p class="text-2xl font-bold text-ink">
              {formatRevenue(restaurant.subscription.plan.price.toString())}
            </p>
          </div>
          <div>
            <p class="text-[13px] text-ink-muted">Давтамж</p>
            <p class="text-sm font-medium text-ink">
              {restaurant.subscription.plan.interval === "monthly"
                ? "Сар бүр"
                : restaurant.subscription.plan.interval}
            </p>
          </div>
        </div>
      </div>

      <!-- Expiry & Status -->
      <div class="bg-sunken rounded-lg p-5 border border-line">
        <h3 class="text-sm font-semibold text-ink mb-4">
          Хугацааны мэдээлэл
        </h3>
        <div class="space-y-3">
          <div>
            <p class="text-[13px] text-ink-muted">Эхлэх огноо</p>
            <p class="text-sm font-medium text-ink">
              {formatDate(restaurant.subscription.start_date)}
            </p>
          </div>
          <div>
            <p class="text-[13px] text-ink-muted">Дуусах огноо</p>
            <p class="text-sm font-medium text-ink">
              {formatDate(restaurant.subscription.end_date)}
            </p>
          </div>
          <div
            class="flex items-center gap-2 mt-2 p-2 bg-surface rounded border border-line"
          >
            {#if restaurant.subscription.is_due_soon}
              <AlertCircle class="w-5 h-5 text-warning" />
              <span class="text-sm font-semibold text-warning"
                >Удахгүй дуусах</span
              >
            {:else if restaurant.subscription.is_expired}
              <AlertCircle class="w-5 h-5 text-danger" />
              <span class="text-sm font-semibold text-danger">Дууссан</span>
            {:else}
              <Clock class="w-5 h-5 text-ink-muted" />
              <span class="text-sm font-semibold text-ink-muted"
                >{restaurant.subscription.days_until_expiry} өдөр үлдсэн</span
              >
            {/if}
          </div>
        </div>
      </div>

      <!-- Payment Summary -->
      <div
        class="md:col-span-2 bg-sunken rounded-lg p-5 border border-line"
      >
        <h3 class="text-sm font-semibold text-ink mb-4">
          Төлбөрийн хураангуй
        </h3>
        <div class="grid grid-cols-3 gap-4">
          <div class="bg-surface rounded border border-line p-4 text-center">
            <p class="text-[13px] text-ink-muted mb-1">Нийт төлөгдсөн</p>
            <p class="text-xl font-bold text-ink">
              {formatRevenue(
                restaurant.subscription.payment_summary.total_paid.toString(),
              )}
            </p>
          </div>
          <div class="bg-surface rounded border border-line p-4 text-center">
            <p class="text-[13px] text-ink-muted mb-1">Үлдэгдэл дүн</p>
            <p
              class="text-xl font-bold"
              class:text-danger={restaurant.subscription.payment_summary
                .outstanding_amount > 0}
              class:text-ink={restaurant.subscription.payment_summary
                .outstanding_amount === 0}
            >
              {formatRevenue(
                restaurant.subscription.payment_summary.outstanding_amount.toString(),
              )}
            </p>
          </div>
          <div class="bg-surface rounded border border-line p-4 text-center">
            <p class="text-[13px] text-ink-muted mb-1">Хугацаа хэтэрсэн</p>
            <p
              class="text-xl font-bold"
              class:text-danger={restaurant.subscription.payment_summary
                .overdue_invoices_count > 0}
              class:text-ink={restaurant.subscription.payment_summary
                .overdue_invoices_count === 0}
            >
              {restaurant.subscription.payment_summary.overdue_invoices_count}
            </p>
          </div>
        </div>
      </div>

      <!-- Latest Invoice -->
      <div class="md:col-span-2">
        {#if restaurant.subscription.latest_invoice}
          <div class="bg-sunken rounded-lg p-5 border border-line">
            <h3 class="text-sm font-semibold text-ink mb-4">
              Сүүлийн нэхэмжлэх
            </h3>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p class="text-[13px] text-ink-muted">Дугаар</p>
                <p class="text-sm font-mono font-medium text-ink">
                  {restaurant.subscription.latest_invoice.invoice_number}
                </p>
              </div>
              <div>
                <p class="text-[13px] text-ink-muted">Дүн</p>
                <p class="text-sm font-bold text-ink">
                  {formatRevenue(
                    restaurant.subscription.latest_invoice.amount_due.toString(),
                  )}
                </p>
              </div>
              <div>
                <p class="text-[13px] text-ink-muted">Төлбөр</p>
                <p class="text-sm font-bold text-ink">
                  {formatRevenue(
                    restaurant.subscription.latest_invoice.amount_paid.toString(),
                  )}
                </p>
              </div>
              <div>
                <p class="text-[13px] text-ink-muted">Статус</p>
                <p
                  class="text-sm font-semibold"
                  class:text-success={restaurant.subscription.latest_invoice
                    .status === "paid"}
                  class:text-danger={restaurant.subscription.latest_invoice
                    .status !== "paid"}
                >
                  {restaurant.subscription.latest_invoice.status === "paid"
                    ? "Төлөгдсөн"
                    : "Төлөгдөөгүй"}
                </p>
              </div>
            </div>
          </div>
        {:else}
          <div
            class="bg-sunken rounded-lg p-5 border border-line text-center"
          >
            <p class="text-sm text-ink-muted">Нэхэмжлэх байхгүй</p>
          </div>
        {/if}
      </div>
    </div>
  {:else}
    <div class="flex flex-col items-center justify-center py-12 text-center">
      <AlertCircle class="w-16 h-16 text-ink-subtle mb-4" />
      <h3 class="text-lg font-semibold text-ink mb-2">
        Захиалгын төлөвийн мэдээлэл байхгүй
      </h3>
      <p class="text-sm text-ink-muted max-w-md">
        Энэ рестораны захиалгын төлөвийн мэдээлэл одоогоор байхгүй байна.
        Системд захиалга нэмэх шаардлагатай.
      </p>
    </div>
  {/if}
</div>
