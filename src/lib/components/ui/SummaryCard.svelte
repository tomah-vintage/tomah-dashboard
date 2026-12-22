<script lang="ts">
  import StatCard from "./StatCard.svelte";

  export let title: string;
  export let value: string | number;
  export let icon: any; // lucide icons are Svelte 5 components, not ComponentType
  /** Ignored: the design uses one neutral icon colour. Kept so callers don't break. */
  export let iconColor: string = '';
  export let loading: boolean = false;
</script>

{#if loading}
  <div class="q-card q-stat" aria-busy="true">
    <span class="q-skel h-4 w-24"></span>
    <span class="q-skel h-9 w-32"></span>
  </div>
{:else}
  <StatCard label={title} value={String(value)} {icon} />
{/if}
