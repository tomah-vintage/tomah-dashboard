<script lang="ts">
  import { Button } from "$lib/components/ui/button";
  import { Input } from "$lib/components/ui/input";
  import { goto } from "$app/navigation";
  import { base } from "$app/paths";
  import { page } from "$app/stores";
  import { onMount } from "svelte";
  import { enhance } from "$app/forms";
  import { getCsrfToken } from "$lib/utils/csrf";
  import type { ActionData } from "./$types";

  export let form: ActionData;

  let email = "";
  let otpCode = "";
  let newPassword = "";
  let confirmPassword = "";
  let isLoading = false;
  let csrfToken = "";

  onMount(() => {
    email = $page.url.searchParams.get("email") || "";
    csrfToken = getCsrfToken() || "";
    if (!email) {
      goto(`${base}/forgot-password`);
    }
  });

  function goBack() {
    goto(`${base}/forgot-password`);
  }

  // Handle form result
  $: if (form?.success) {
    goto(`${base}/login`);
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
      <h1 class="text-[28px] font-bold leading-[34px] text-ink">Нууц үг сэргээх</h1>
      <p class="mt-1 text-ink-muted"><strong class="text-ink">{email}</strong> хаяг руу илгээсэн 4 оронтой кодыг оруулна уу.</p>
    </div>

    <form
      method="POST"
      use:enhance={() => {
        isLoading = true;
        return async ({ update }) => {
          isLoading = false;
          await update();
        };
      }}
      class="grid gap-5"
    >
      <input type="hidden" name="csrf_token" value={csrfToken} />
      <input type="hidden" name="email" value={email} />

      <Input
        id="otp_code"
        name="otp_code"
        type="text"
        label="Баталгаажуулах код"
        autocomplete="one-time-code"
        placeholder="1234"
        bind:value={otpCode}
        maxlength="4"
        required
        disabled={isLoading}
      />

      <Input
        id="new_password"
        name="new_password"
        type="password"
        label="Шинэ нууц үг"
        autocomplete="new-password"
        bind:value={newPassword}
        required
        disabled={isLoading}
      />

      <Input
        id="confirm_password"
        name="confirm_password"
        type="password"
        label="Шинэ нууц үг давтах"
        autocomplete="new-password"
        bind:value={confirmPassword}
        required
        disabled={isLoading}
      />

      {#if form?.message}
        <div class="q-notice {form?.success ? 'q-notice--success' : 'q-notice--danger'}" role="alert">
          <p>{form.message}</p>
        </div>
      {/if}

      <Button type="submit" variant="primary" class="w-full" disabled={isLoading}>
        {isLoading ? "Шинэчилж байна..." : "Нууц үг шинэчлэх"}
      </Button>
      <Button variant="ghost" class="w-full" on:click={goBack} disabled={isLoading}>
        Дахин код авах
      </Button>
    </form>
    </div>
  </div>
</div>
