<script lang="ts">
  import type { PageData } from "./$types";
  import { UserPlus, Pencil, Trash2, Users } from "@lucide/svelte";
  import toast from "svelte-french-toast";
  import { Button } from "$lib/components/ui/button";
  import Badge from "$lib/components/ui/badge/Badge.svelte";
  import { PageHeader } from "$lib/components/ui";
  import ConfirmDialog from "$lib/components/ui/ConfirmDialog.svelte";
  import { formatDate, initials } from "$lib/utils/formatters";
  import {
    createGetRestaurantStaffQuery,
    createDeleteRestaurantStaffMutation,
    type RestaurantStaffUser,
  } from "$lib/queries/restaurant-queries";
  import CreateUserModal from "$lib/components/restaurant-detail/CreateUserModal.svelte";
  import EditUserModal from "$lib/components/restaurant-detail/EditUserModal.svelte";

  let { data }: { data: PageData } = $props();

  const staffQuery = createGetRestaurantStaffQuery();
  const deleteMutation = createDeleteRestaurantStaffMutation();
  const users = $derived($staffQuery.data?.results ?? []);

  let showCreate = $state(false);
  let showEdit = $state(false);
  let editing = $state<RestaurantStaffUser | null>(null);
  let deleting = $state<RestaurantStaffUser | null>(null);

  const ROLES: Record<number, string> = { 1: "Супер админ", 2: "Платформ админ", 3: "Ресторан админ" };
  const fullName = (u: RestaurantStaffUser) => [u.first_name, u.last_name].filter(Boolean).join(" ") || u.email;
  const isMe = (u: RestaurantStaffUser) => u.email === data.user.email;

  async function confirmDelete() {
    if (!deleting) return;
    const name = fullName(deleting);
    try {
      await $deleteMutation.mutateAsync(deleting.id);
      toast.success(`${name} ажилтныг устгалаа`);
      deleting = null;
    } catch {
      toast.error("Ажилтныг устгахад алдаа гарлаа");
    }
  }
</script>

<svelte:head>
  <title>Ажилтан | Qpick</title>
</svelte:head>

<div class="flex flex-col gap-6">
  <PageHeader title="Ажилтан" description="Рестораны самбарт нэвтрэх ажилтнуудыг удирдах.">
    <Button variant="primary" on:click={() => (showCreate = true)}>
      <UserPlus size={20} strokeWidth={1.75} /> Ажилтан нэмэх
    </Button>
  </PageHeader>

  <section class="q-card">
    {#if $staffQuery.isLoading}
      <div class="q-card__body flex flex-col gap-3">
        {#each Array(4) as _}<div class="q-skel h-12"></div>{/each}
      </div>
    {:else if $staffQuery.isError}
      <div class="q-card__body">
        <div class="q-notice q-notice--danger" role="alert"><p><strong>Ажилтны жагсаалт ачаалж чадсангүй</strong>{$staffQuery.error?.message}</p></div>
      </div>
    {:else if users.length === 0}
      <div class="q-empty">
        <span class="q-empty__icon"><Users size={20} strokeWidth={1.75} /></span>
        <h3>Ажилтан хараахан алга</h3>
        <p>Ажилтан нэмбэл тэд өөрийн и-мэйлээр самбарт нэвтэрч захиалга хүлээн авна.</p>
      </div>
    {:else}
      <div class="q-tablewrap">
        <table class="q-table">
          <thead><tr><th>Ажилтан</th><th>Утас</th><th>Эрх</th><th>Бүртгүүлсэн</th><th>Сүүлд нэвтэрсэн</th><th><span class="sr-only">Үйлдэл</span></th></tr></thead>
          <tbody>
            {#each users as u (u.id)}
              <tr>
                <td>
                  <div class="flex items-center gap-3">
                    <span class="q-avatar">{initials(fullName(u))}</span>
                    <div class="min-w-0">
                      <b>{fullName(u)}</b>{#if isMe(u)} <Badge plain>Та</Badge>{/if}
                      <span class="q-table__sub truncate">{u.email}</span>
                    </div>
                  </div>
                </td>
                <td class="num {u.phone ? '' : 'text-ink-subtle'}">{u.phone || "Бөглөөгүй"}</td>
                <td><Badge plain>{ROLES[u.role] ?? "Ажилтан"}</Badge></td>
                <td class="num text-ink-muted">{formatDate(u.created_at)}</td>
                <td class="num text-ink-muted">{u.last_login ? formatDate(u.last_login) : "—"}</td>
                <td>
                  <div class="flex justify-end gap-1">
                    <Button variant="ghost" size="sm" icon aria-label="Засах" on:click={() => { editing = u; showEdit = true; }}>
                      <Pencil size={20} strokeWidth={1.75} />
                    </Button>
                    {#if !isMe(u)}
                      <Button variant="danger-ghost" size="sm" icon aria-label="Устгах" on:click={() => (deleting = u)}>
                        <Trash2 size={20} strokeWidth={1.75} />
                      </Button>
                    {/if}
                  </div>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  </section>
</div>

<ConfirmDialog
  open={!!deleting}
  title="Ажилтан устгах уу?"
  description={deleting ? `${fullName(deleting)} самбарт нэвтрэх эрхээ алдана. Энэ үйлдлийг буцаах боломжгүй.` : ""}
  confirmText="Устгах"
  cancelText="Болих"
  loading={$deleteMutation.isPending}
  onConfirm={confirmDelete}
  onCancel={() => (deleting = null)}
/>

{#if showCreate}
  <CreateUserModal
    restaurantId={data.restaurantId}
    bind:showModal={showCreate}
    on:userCreated={() => { $staffQuery.refetch(); toast.success("Ажилтан нэмэгдлээ"); }}
  />
{/if}

{#if showEdit}
  <EditUserModal
    bind:showModal={showEdit}
    user={editing}
    on:userUpdated={() => { editing = null; $staffQuery.refetch(); }}
    on:close={() => (editing = null)}
  />
{/if}
