<script lang="ts">
  import { Button } from "$lib/components/ui/button";
  import { Input } from "$lib/components/ui/input";
  import { goto } from "$app/navigation";
  import { base } from "$app/paths";
  import { onMount } from "svelte";
  import { enhance } from "$app/forms";
  import { getCsrfToken } from "$lib/utils/csrf";
  import type { ActionData } from "./$types";

  export let form: ActionData;

  let email = "";
  let isLoading = false;
  let csrfToken = "";

  onMount(() => {
    csrfToken = getCsrfToken() || "";
  });

  function goBack() {
    goto(`${base}/login`);
  }

  // Handle successful form submission
  $: if (form?.success && form?.email) {
    goto(`${base}/reset-password?email=${encodeURIComponent(form.email)}`);
  }
</script>

<svelte:head>
  <title>Нууц үг сэргээх | Qpick</title>
</svelte:head>

<div class="grid min-h-screen place-items-center bg-bg p-4">
  <div class="q-card w-full max-w-md">
    <div class="q-card__body grid gap-6">
    <div class="q-brand">
      <span class="q-brand__mark" aria-hidden="true">T</span>
      <div><b>Tomah</b><small>Рестораны самбар</small></div>
    </div>
    <div>
      <h1 class="text-[28px] font-bold leading-[34px] text-ink">Нууц үг мартсан уу?</h1>
      <p class="mt-1 text-ink-muted">Бүртгэлтэй и-мэйл хаягаа оруулбал нууц үг сэргээх код илгээнэ.</p>
    </div>

    <form
      method="POST"
      use:enhance={() => {
        isLoading = true;
        return async ({ result, update }) => {
          isLoading = false;
          await update();
        };
      }}
      class="grid gap-5"
    >
      <input type="hidden" name="csrf_token" value={csrfToken} />
      <Input
        id="email"
        name="email"
        type="email"
        label="И-мэйл"
        autocomplete="username"
        placeholder="name@example.com"
        bind:value={email}
        required
        disabled={isLoading}
      />

      {#if form?.message}
        <div class="q-notice {form?.success ? 'q-notice--success' : 'q-notice--danger'}" role="alert">
          <p>{form.message}</p>
        </div>
      {/if}

      <Button type="submit" variant="primary" class="w-full" disabled={isLoading}>
        {isLoading ? "Илгээж байна..." : "Код илгээх"}
      </Button>
      <Button variant="ghost" class="w-full" on:click={goBack} disabled={isLoading}>
        Нэвтрэх хуудас руу буцах
      </Button>
    </form>
    </div>
  </div>
</div>
