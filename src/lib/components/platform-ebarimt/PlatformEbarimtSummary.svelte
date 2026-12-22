<script lang="ts">
  import { CheckCircle, XCircle, Clock, Ban, FileText } from "@lucide/svelte";
  import type { VatReceiptSummary } from "$lib/types/restaurant";

  export let summary: VatReceiptSummary | undefined = undefined;
  export let isLoading: boolean = false;
</script>

<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
  {#if isLoading}
    {#each Array(5) as _}
      <div class="bg-surface rounded-xl border border-line p-5 animate-pulse">
        <div class="h-4 bg-sunken rounded w-1/2 mb-3"></div>
        <div class="h-8 bg-sunken rounded w-1/3"></div>
      </div>
    {/each}
  {:else}
    <div class="bg-surface rounded-xl border border-line p-5 flex items-center gap-4">
      <div class="p-2 bg-info-soft rounded-lg">
        <FileText class="w-5 h-5 text-info" />
      </div>
      <div>
        <p class="text-[13px] text-ink-muted font-medium">Нийт</p>
        <p class="text-2xl font-bold text-ink">{summary?.total ?? "—"}</p>
      </div>
    </div>

    <div class="bg-surface rounded-xl border border-line p-5 flex items-center gap-4">
      <div class="p-2 bg-success-soft rounded-lg">
        <CheckCircle class="w-5 h-5 text-success" />
      </div>
      <div>
        <p class="text-[13px] text-ink-muted font-medium">Үүссэн</p>
        <p class="text-2xl font-bold text-success">{summary?.created ?? "—"}</p>
      </div>
    </div>

    <div class="bg-surface rounded-xl border border-line p-5 flex items-center gap-4">
      <div class="p-2 bg-danger-soft rounded-lg">
        <XCircle class="w-5 h-5 text-danger" />
      </div>
      <div>
        <p class="text-[13px] text-ink-muted font-medium">Алдаатай</p>
        <p class="text-2xl font-bold text-danger">{summary?.failed ?? "—"}</p>
      </div>
    </div>

    <div class="bg-surface rounded-xl border border-line p-5 flex items-center gap-4">
      <div class="p-2 bg-warning-soft rounded-lg">
        <Clock class="w-5 h-5 text-warning" />
      </div>
      <div>
        <p class="text-[13px] text-ink-muted font-medium">Хүлээгдэж байна</p>
        <p class="text-2xl font-bold text-warning">{summary?.pending ?? "—"}</p>
      </div>
    </div>

    <div class="bg-surface rounded-xl border border-line p-5 flex items-center gap-4">
      <div class="p-2 bg-sunken rounded-lg">
        <Ban class="w-5 h-5 text-ink-muted" />
      </div>
      <div>
        <p class="text-[13px] text-ink-muted font-medium">Цуцлагдсан</p>
        <p class="text-2xl font-bold text-ink-muted">{summary?.cancelled ?? "—"}</p>
      </div>
    </div>
  {/if}
</div>
