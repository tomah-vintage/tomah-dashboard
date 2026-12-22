<script lang="ts">
  import MenuItemEditor from "$lib/components/menu-management/MenuItemEditor.svelte";
  let { data } = $props();
</script>

<svelte:head>
  <title>{data.menuItem.name} | Qpick</title>
</svelte:head>

{#key data.menuItem.id}
  <MenuItemEditor item={data.menuItem} restaurantId={data.menuItem.restaurant} />
{/key}
