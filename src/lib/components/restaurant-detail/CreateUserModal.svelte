<script lang="ts">
  import { createEventDispatcher } from "svelte";
  import CreateUserForm from "./CreateUserForm.svelte";
  import Modal from "$lib/components/ui/modal/Modal.svelte";

  export let showModal: boolean;
  export let restaurantId: string;

  const dispatch = createEventDispatcher();

  function closeModal() {
    showModal = false;
    dispatch("close");
  }


  function handleSuccess() {
    closeModal();
    dispatch("userCreated");
  }
</script>

<Modal isOpen={showModal} onClose={closeModal}>
  <h2 class="q-card__title mb-5 pr-10">Ажилтан нэмэх</h2>
  <CreateUserForm {restaurantId} on:success={handleSuccess} />
</Modal>
