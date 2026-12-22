<script lang="ts">
  import MenuItemEditor from "$lib/components/menu-management/MenuItemEditor.svelte";
  export let data;
</script>

<svelte:head>
  <title>Хоол нэмэх | Qpick</title>
</svelte:head>

<MenuItemEditor restaurantId={data.user!.restaurant.id} />
