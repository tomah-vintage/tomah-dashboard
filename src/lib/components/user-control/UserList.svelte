<script lang="ts">
  import { initials } from "$lib/utils/formatters";
  import type { UserListData } from "$lib/types/auth";
  import { MoreHorizontal } from "@lucide/svelte";

  export let users: UserListData[];

  const getRoleClass = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-danger-soft text-danger";
      case "restaurant":
        return "bg-info-soft text-info";
      default:
        return "bg-sunken text-ink";
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("mn-MN", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date);
  };


</script>

<div class="overflow-x-auto">
  <table class="min-w-full text-sm text-left text-ink-muted">
    <thead class="text-[13px] text-ink-muted uppercase bg-sunken">
      <tr>
        <th scope="col" class="p-4">
          <div class="flex items-center">
            <input
              id="checkbox-all"
              type="checkbox"
              class="w-4 h-4 text-info bg-sunken border-line rounded focus:ring-ink"
            />
            <label for="checkbox-all" class="sr-only">сонгох</label>
          </div>
        </th>
        <th scope="col" class="px-6 py-3">Хэрэглэгч</th>
        <th scope="col" class="px-6 py-3">Хандах эрх</th>
        <th scope="col" class="px-6 py-3">Сүүлд идэвхтэй байсан</th>
        <th scope="col" class="px-6 py-3">Нэмэгдсэн огноо</th>
        <th scope="col" class="px-6 py-3"></th>
        <!-- Empty for ellipsis menu -->
      </tr>
    </thead>
    <tbody>
      {#each users as user (user.id)}
        <tr class="bg-surface border-b hover:bg-hover">
          <td class="w-4 p-4">
            <div class="flex items-center">
              <input
                id="checkbox-{user.id}"
                type="checkbox"
                class="w-4 h-4 text-info bg-sunken border-line rounded focus:ring-ink"
              />
              <label for="checkbox-{user.id}" class="sr-only">сонгох</label>
            </div>
          </td>
          <th
            scope="row"
            class="flex items-center px-6 py-4 text-ink whitespace-nowrap"
          >
            <span class="q-avatar mr-3" aria-hidden="true">{initials([user.first_name, user.last_name].filter(Boolean).join(" ") || user.email)}</span>
            <div>
              <div class="font-semibold">{[user.first_name, user.last_name].filter(Boolean).join(" ") || user.email}</div>
              {#if user.first_name || user.last_name}<div class="font-normal text-ink-muted">{user.email}</div>{/if}
            </div>
          </th>
          <td class="px-6 py-4">
            <span
              class="px-2 py-1 font-semibold leading-tight rounded-full text-[13px] {getRoleClass(
                user.role.name
              )}"
            >
              {user.role.name}
            </span>
          </td>
          <td class="px-6 py-4">
            {user.last_login ? formatDate(user.last_login) : "байхгүй"}
          </td>
          <td class="px-6 py-4">
            {formatDate(user.created_at)}
          </td>
          <td class="px-6 py-4 text-right">
            <button class="text-ink-muted hover:text-ink-muted">
              <MoreHorizontal class="w-5 h-5" />
            </button>
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>
