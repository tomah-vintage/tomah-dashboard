<script lang="ts">
  export let value = "";
  export let placeholder = "";
  export let rows = 3;
  export let disabled = false;
  export let readonly = false;
  export let id = "";
  export let name = "";
  export let required = false;
</script>

<textarea
  {id}
  {name}
  {placeholder}
  {rows}
  {disabled}
  {readonly}
  {required}
  bind:value
  class="q-textarea"
  {...$$restProps}
  on:input
  on:change
  on:focus
  on:blur
></textarea>