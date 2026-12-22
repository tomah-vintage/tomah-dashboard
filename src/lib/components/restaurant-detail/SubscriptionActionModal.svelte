<script lang="ts">
  import { CheckCircle, XCircle } from "@lucide/svelte";
  import { Button } from "$lib/components/ui/button";
  import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
  } from "$lib/components/ui/dialog";
  import CircularLoader from "$lib/components/ui/CircularLoader.svelte";
  import type { TanStackMutation } from "$lib/types/tanstack";

  export let open: boolean = false;
  export let action: "activate" | "deactivate" | null = null;
  export let onConfirm: () => void;
  export let onCancel: () => void;
  export let activateSubscriptionMutation: TanStackMutation<any, any, any>;
  export let deactivateSubscriptionMutation: TanStackMutation<any, any, any>;
</script>

<Dialog bind:open>
  <DialogContent class="max-w-md">
    <DialogHeader>
      <DialogTitle>
        {#if action === "activate"}
          Захиалгын төлөвийг идэвхжүүлэх
        {:else if action === "deactivate"}
          Захиалгын төлөвийг цуцлах
        {/if}
      </DialogTitle>
    </DialogHeader>

    <div class="px-6 py-4">
      {#if action === "activate"}
        <div class="flex items-start gap-4">
          <div
            class="flex-shrink-0 w-12 h-12 rounded-full bg-success-soft flex items-center justify-center"
          >
            <CheckCircle class="w-6 h-6 text-success" />
          </div>
          <div class="flex-1">
            <p class="text-ink-muted mb-2">
              Та энэ рестораны захиалгын төлөвийг идэвхжүүлэхдээ итгэлтэй байна
              уу?
            </p>
            <p class="text-sm text-ink-muted">
              Идэвхжүүлснээр ресторан системийн бүх үйлчилгээг ашиглах боломжтой
              болно.
            </p>
          </div>
        </div>
      {:else if action === "deactivate"}
        <div class="flex items-start gap-4">
          <div
            class="flex-shrink-0 w-12 h-12 rounded-full bg-danger-soft flex items-center justify-center"
          >
            <XCircle class="w-6 h-6 text-danger" />
          </div>
          <div class="flex-1">
            <p class="text-ink-muted mb-2">
              Та энэ рестораны захиалгын төлөвийг цуцлахдаа итгэлтэй байна уу?
            </p>
            <p class="text-sm text-ink-muted">
              Цуцласнаар ресторан системийн үйлчилгээг ашиглах боломжгүй болно.
            </p>
          </div>
        </div>
      {/if}
    </div>

    <div class="px-6 py-4 bg-sunken flex gap-3 justify-end rounded-b-lg">
      <Button
        on:click={onCancel}
        variant="secondary"
        disabled={$activateSubscriptionMutation.isPending ||
          $deactivateSubscriptionMutation.isPending}
      >
        Болих
      </Button>
      <Button
        on:click={onConfirm}
        disabled={$activateSubscriptionMutation.isPending ||
          $deactivateSubscriptionMutation.isPending}
        class={action === "activate"
          ? "bg-success hover:bg-success"
          : "bg-danger hover:bg-danger"}
      >
        {#if $activateSubscriptionMutation.isPending || $deactivateSubscriptionMutation.isPending}
          <CircularLoader size="xs" color="white" className="mr-2" />
        {/if}
        {action === "activate" ? "Идэвхжүүлэх" : "Цуцлах"}
      </Button>
    </div>
  </DialogContent>
</Dialog>
