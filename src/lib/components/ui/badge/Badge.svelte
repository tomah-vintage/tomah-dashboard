<script lang="ts">
  // Design system: q-badge. `tone` comes from the status vocabulary ($lib/utils/status).
  export let tone: "neutral" | "brand" | "info" | "warning" | "success" | "danger" = "neutral";
  export let plain: boolean = false;
  /** @deprecated use tone */
  export let variant: "default" | "primary" | "secondary" | "destructive" | "outline" | undefined = undefined;
  export let class_ = "";
  let className = "";
  export { className as class };

  const legacy: Record<string, typeof tone> = { default: "brand", primary: "brand", secondary: "neutral", destructive: "danger", outline: "neutral" };
  $: t = variant ? legacy[variant] : tone;
</script>

<span class="q-badge {t !== 'neutral' ? `q-badge--${t}` : ''} {plain ? 'q-badge--plain' : ''} {class_} {className}" {...$$restProps}>
  <slot />
</span>
