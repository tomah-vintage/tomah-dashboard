<script lang="ts">
  export let for_: string | undefined = undefined;
</script>

<label for={for_} class="q-label">
  <slot />
</label>