<script lang="ts">
  // Daily revenue bars in the dashboard.png style. Single series: the API has no previous-period series yet.
  import { formatNumber, formatPrice } from "$lib/utils/formatters";
  import type { TimeSeriesData } from "$lib/types/insights";

  export let data: TimeSeriesData[] = [];

  const WEEKDAYS = ["Ня", "Да", "Мя", "Лх", "Пү", "Ба", "Бя"];
  const todayKey = new Date().toDateString();

  $: rows = [...data].sort((a, b) => +new Date(a.date) - +new Date(b.date));
  $: max = Math.max(0, ...rows.map((r) => r.revenue));
  // Round the axis up to 1, 2 or 5 × 10^n so the two gridlines land on readable numbers.
  $: niceMax = (() => {
    if (max <= 0) return 1;
    const p = 10 ** Math.floor(Math.log10(max));
    return [1, 2, 2.5, 5, 10].map((m) => m * p).find((v) => v >= max)!;
  })();
  $: peak = rows.reduce((best, r, i) => (r.revenue > (rows[best]?.revenue ?? -1) ? i : best), 0);
  $: labelEvery = rows.length > 10 ? Math.ceil(rows.length / 8) : 1;

  function label(d: string) {
    const date = new Date(d);
    if (date.toDateString() === todayKey) return "Өнөөдөр";
    if (rows.length <= 7) return WEEKDAYS[date.getDay()];
    return `${String(date.getMonth() + 1).padStart(2, "0")}.${String(date.getDate()).padStart(2, "0")}`;
  }
</script>

<div class="relative pt-2">
  <div class="pointer-events-none absolute inset-x-0 top-2 h-[220px]">
    {#each [0.5, 1] as f}
      <div class="absolute inset-x-0 border-t border-chart-grid" style="bottom: {f * 100}%">
        <span class="num subtle absolute left-0 -top-5 text-[13px]">{formatNumber(niceMax * f)}</span>
      </div>
    {/each}
    <div class="absolute inset-x-0 bottom-0 border-t border-line"></div>
  </div>
  <div class="relative flex gap-2 pl-16">
    {#each rows as r, i}
      <div class="flex min-w-0 flex-1 flex-col items-center gap-2">
        <div class="relative flex h-[220px] w-full items-end justify-center">
          {#if i === peak && r.revenue > 0}
            <span class="num absolute text-[13px] font-bold" style="bottom: calc({(r.revenue / niceMax) * 100}% + 6px)">{formatPrice(r.revenue)}</span>
          {/if}
          <span
            class="w-[40%] max-w-[18px] rounded-t bg-chart-primary"
            style="height: {(r.revenue / niceMax) * 100}%"
            title="{label(r.date)}: {formatPrice(r.revenue)}"
          ></span>
        </div>
        <span class="text-[13px] leading-[18px] font-semibold {label(r.date) === 'Өнөөдөр' ? 'font-extrabold text-ink' : 'text-ink-muted'}" class:invisible={i % labelEvery !== 0 && i !== rows.length - 1}>{label(r.date)}</span>
      </div>
    {/each}
  </div>
</div>
