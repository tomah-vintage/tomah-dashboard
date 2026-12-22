<script lang="ts">
  import { createLoginMutation } from "$lib/queries/auth-queries";
  import { goto } from "$app/navigation";
  import { Eye, EyeOff } from "@lucide/svelte";
  import { Button } from "$lib/components/ui/button";
  import { Input } from "$lib/components/ui/input";
  import { page } from "$app/stores";
  import { base } from "$app/paths";
  import { sessionStore } from "$lib/stores/sessionStore";
  import { PUBLIC_BACKEND_URL } from "$env/static/public";
  import type { User } from "$lib/types/auth";
  import { loginSchema } from "$lib/schemas/auth.schema";
  import { validate } from "$lib/utils/validation";

  const loginMutation = createLoginMutation();

  let email = "";
  let password = "";
  let showPassword = false;
  let validationErrors: Record<string, string[]> = {};

  const handleSubmit = () => {
    // Clear previous validation errors
    validationErrors = {};

    // Validate input
    const validationResult = validate(loginSchema, { email, password });

    if (!validationResult.success) {
      validationErrors = validationResult.errorsByField || {};
      return;
    }

    // Proceed with login
    $loginMutation.mutate(validationResult.data!, {
      onSuccess: async (data) => {
        // Cookies are now set by the server endpoint as HttpOnly
        // Fetch user data and update session store immediately
        try {
          const userResponse = await fetch(`${PUBLIC_BACKEND_URL}/api/me/`, {
            headers: {
              Authorization: `Bearer ${data.access}`,
            },
          });

          if (userResponse.ok) {
            const user: User = await userResponse.json();
            sessionStore.set({
              user: {
                ...user,
                name: `${user.first_name} ${user.last_name}`,
                restaurantId: user.restaurant?.id,
              },
            });
          }
        } catch (error) {
          console.error(
            "Нэвтэрсний дараа хэрэглэгчийн мэдээллийг авахад алдаа гарлаа:",
            error,
          );
        }

        const redirectTo = $page.url.searchParams.get("redirectTo");
        goto(redirectTo || `${base}/`);
      },
    });
  };
</script>

<svelte:head>
  <title>Нэвтрэх | Qpick</title>
</svelte:head>

<div class="grid min-h-screen place-items-center bg-bg p-4">
  <div class="q-card w-full max-w-md">
    <div class="q-card__body grid gap-6">
      <div class="q-brand">
        <span class="q-brand__mark" aria-hidden="true">T</span>
        <div><b>Tomah</b><small>Рестораны самбар</small></div>
      </div>
      <div>
        <h1 class="text-[28px] font-bold leading-[34px] text-ink">Нэвтрэх</h1>
        <p class="mt-1 text-ink-muted">Рестораныхаа самбарт и-мэйл, нууц үгээрээ нэвтэрнэ үү.</p>
      </div>
      <form on:submit|preventDefault={handleSubmit} class="grid gap-5" novalidate>
        <Input
          id="email"
          name="email"
          label="И-мэйл"
          type="email"
          autocomplete="username"
          placeholder="name@example.com"
          bind:value={email}
          error={validationErrors.email?.[0]}
          required
        />
        <Input
          id="password"
          name="password"
          label="Нууц үг"
          type={showPassword ? "text" : "password"}
          autocomplete="current-password"
          class="pr-12"
          bind:value={password}
          error={validationErrors.password?.[0]}
          required
        >
          <Button
            slot="action"
            variant="ghost"
            size="sm"
            icon
            aria-label={showPassword ? "Нууц үг нуух" : "Нууц үг харах"}
            on:click={() => (showPassword = !showPassword)}
          >
            {#if showPassword}<EyeOff size={20} strokeWidth={1.75} />{:else}<Eye size={20} strokeWidth={1.75} />{/if}
          </Button>
        </Input>
        {#if $loginMutation.isError}
          <div class="q-notice q-notice--danger" role="alert">
            <p><strong>Нэвтэрч чадсангүй</strong>{$loginMutation.error?.message}</p>
          </div>
        {/if}
        <Button variant="primary" type="submit" class="w-full" disabled={$loginMutation.isPending}>
          {$loginMutation.isPending ? "Нэвтэрч байна…" : "Нэвтрэх"}
        </Button>
      </form>
      <a class="q-link justify-self-center" href="{base}/forgot-password">Нууц үгээ мартсан уу?</a>
    </div>
  </div>
</div>
