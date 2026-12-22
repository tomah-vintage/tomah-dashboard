<script lang="ts">

  export let icon: any; // lucide icons are Svelte 5 components, not ComponentType
  export let title: string;
  export let description: string;
</script>

<div class="q-empty">
  <span class="q-empty__icon"><svelte:component this={icon} aria-hidden="true" /></span>
  <h3>{title}</h3>
  <p>{description}</p>
</div>