<script lang="ts">
  export let title: string = 'Алдаа гарлаа';
  export let message: string;
  /** Extra classes only; the notice styles itself. */
  export let containerClass: string = '';
</script>

<div class="q-notice q-notice--danger {containerClass}" role="alert">
  <p><strong>{title}</strong> {message}</p>
</div>
