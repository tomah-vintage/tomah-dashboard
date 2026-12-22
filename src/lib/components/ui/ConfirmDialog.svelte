<script lang="ts">
  import { X } from "@lucide/svelte";
  import { Button } from "$lib/components/ui/button";

  let { 
    open = $bindable(false),
    title = "Баталгаажуулах",
    description = "Та итгэлтэй байна уу?",
    confirmText = "Тийм",
    cancelText = "Үгүй",
    variant = "destructive",
    loading = false,
    onConfirm,
    onCancel
  } = $props<{
    open: boolean;
    title?: string;
    description?: string;
    confirmText?: string;
    cancelText?: string;
    variant?: "destructive" | "primary" | "secondary";
    loading?: boolean;
    onConfirm: () => void;
    onCancel?: () => void;
  }>();

  function handleCancel() {
    if (loading) return; // Prevent cancel during loading
    open = false;
    onCancel?.();
  }

  function handleConfirm() {
    if (loading) return; // Prevent multiple clicks during loading
    onConfirm();
  }

  function handleBackdropClick(event: MouseEvent) {
    if (loading) return; // Prevent closing during loading
    if (event.target === event.currentTarget) {
      handleCancel();
    }
  }
</script>

<svelte:window onkeydown={(e) => open && e.key === "Escape" && handleCancel()} />

{#if open}
  <div class="fixed inset-0 z-50 grid place-items-center bg-scrim p-4" onclick={handleBackdropClick} role="presentation">
    <div
      class="q-card w-full max-w-md rounded-lg"
      style="box-shadow: var(--shadow-pop)"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="dialog-title"
      aria-describedby="dialog-description"
    >
      <div class="q-card__head">
        <h2 id="dialog-title" class="q-card__title">{title}</h2>
        <button type="button" class="q-btn q-btn--ghost q-btn--icon" onclick={handleCancel} disabled={loading} aria-label="Хаах">
          <X strokeWidth={1.75} />
        </button>
      </div>
      <div class="q-card__body">
        <p id="dialog-description" class="text-ink-muted">{description}</p>
        <div class="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onclick={handleCancel} disabled={loading}>{cancelText}</Button>
          <Button variant={variant === "destructive" ? "danger" : variant} onclick={handleConfirm} disabled={loading}>{confirmText}</Button>
        </div>
      </div>
    </div>
  </div>
{/if}
