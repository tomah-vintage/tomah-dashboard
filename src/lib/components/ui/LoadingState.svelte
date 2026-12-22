<script lang="ts">
  export let message: string = "Ачааллаж байна...";
  export let containerClass: string = "q-card";
</script>

<div class="{containerClass} grid gap-3 p-6" aria-busy="true" aria-label={message}>
  <span class="q-skel h-5 w-1/3"></span>
  <span class="q-skel h-5 w-full"></span>
  <span class="q-skel h-5 w-2/3"></span>
</div>
