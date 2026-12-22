<script lang="ts">
  import { createEventDispatcher } from "svelte";
  import EditUserForm from "./EditUserForm.svelte";
  import Modal from "$lib/components/ui/modal/Modal.svelte";
  import type { RestaurantStaffUser } from "$lib/queries/restaurant-queries";

  export let showModal: boolean;
  export let user: RestaurantStaffUser | null;

  const dispatch = createEventDispatcher();

  function closeModal() {
    showModal = false;
    dispatch("close");
  }


  function handleSuccess() {
    closeModal();
    dispatch("userUpdated");
  }
</script>

<Modal isOpen={showModal && !!user} onClose={closeModal}>
  <h2 class="q-card__title mb-5 pr-10">Ажилтны мэдээлэл засах</h2>
  {#if user}<EditUserForm {user} on:success={handleSuccess} />{/if}
</Modal>
