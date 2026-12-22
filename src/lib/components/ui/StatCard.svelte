<script lang="ts">
  // q-stat. `delta` is a growth %; null means there is no previous period to compare with.
  import { ArrowUpRight, ArrowDownRight } from "@lucide/svelte";

  export let label: string;
  export let value: string;
  export let icon: any = null;
  export let delta: number | null | undefined = undefined;
  export let compareLabel: string = "";
  /** Free text instead of a delta. */
  export let note: string = "";
</script>

<div class="q-card q-stat">
  <span class="q-stat__label">
    {#if icon}<svelte:component this={icon} aria-hidden="true" />{/if}{label}
  </span>
  <span class="q-stat__value">{value}</span>
  {#if note}
    <span class="q-stat__delta">{note}</span>
  {:else if delta === null}
    <span class="q-stat__delta">Харьцуулах өмнөх үе алга</span>
  {:else if delta !== undefined}
    <span class="q-stat__delta">
      <b class={delta >= 0 ? "up" : "down"}>
        <svelte:component this={delta >= 0 ? ArrowUpRight : ArrowDownRight} aria-hidden="true" />{Math.abs(delta).toFixed(1)}%
      </b>{compareLabel}
    </span>
  {/if}
</div>
