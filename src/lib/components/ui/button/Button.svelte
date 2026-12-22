<script lang="ts">
  // Design system: q-btn (design/system/COMPONENTS.md). Old variant names map onto the new ones.
  type Variant =
    | "primary" | "secondary" | "ghost" | "danger" | "danger-ghost"
    | "tertiary" | "outline" | "error";
  export let variant: Variant = "primary";
  export let size: "sm" | "md" | "lg" = "md";
  export let icon: boolean = false;
  export let href: string | undefined = undefined;
  export let disabled: boolean = false;

  const alias: Record<string, string> = { tertiary: "ghost", outline: "secondary", error: "danger" };

  const { class: classFromParent, ...rest } = $$restProps;

  $: finalClasses = [
    "q-btn",
    `q-btn--${alias[variant] ?? variant}`,
    size === "sm" && "q-btn--sm",
    icon && "q-btn--icon",
    classFromParent,
  ].filter(Boolean).join(" ");
</script>

{#if href}
  <a {href} class={finalClasses} {...rest}>
    <slot />
  </a>
{:else}
  <button type="button" {disabled} class={finalClasses} {...rest} on:click>
    <slot />
  </button>
{/if}
