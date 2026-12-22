<script lang="ts">
  export let type:
    | "text"
    | "textarea"
    | "checkbox"
    | "date"
    | "password"
    | "email"
    | "number"
    | "price" = "text";
  export let label: string | undefined = undefined;
  export let value: string | boolean | number | undefined = undefined;
  export let placeholder: string | undefined = undefined;
  export let error: string | undefined = undefined;
  export let id: string | undefined = undefined;

  const { class: classFromParent, ...rest } = $$restProps;

  // Design system field: q-label + q-input/q-textarea + q-error (design/system/COMPONENTS.md)
  $: finalClasses = `${type === "textarea" ? "q-textarea" : "q-input"} ${classFromParent || ""}`;
  $: invalid = error ? true : undefined;

  function handleNumberInput(e: Event) {
    const target = e.target as HTMLInputElement;
    const sanitizedValue = target.value.replace(/[^0-9]/g, "");
    value = sanitizedValue === "" ? "" : parseFloat(sanitizedValue);
  }

  let displayValue: string = "";

  function formatPrice(numStr: string | number | undefined): string {
    if (numStr === undefined || numStr === null || numStr === "") {
      return "";
    }
    const num =
      typeof numStr === "string"
        ? parseInt(numStr.replace(/[^0-9]/g, ""), 10)
        : numStr;
    if (isNaN(num)) {
      return "";
    }
    return num.toLocaleString("en-US") + "₮";
  }

  function handlePriceInput(e: Event) {
    const target = e.target as HTMLInputElement;
    let currentInput = target.value;

    let rawNumericString = currentInput
      .replace(/₮/g, "")
      .replace(/,/g, "")
      .replace(/[^0-9]/g, "");

    const previousFormattedValue = formatPrice(String(value!));
    if (
      previousFormattedValue.endsWith("₮") &&
      currentInput === previousFormattedValue.slice(0, -1)
    ) {
      rawNumericString = rawNumericString.slice(0, -1);
    }
    value =
      rawNumericString === "" ? undefined : parseInt(rawNumericString, 10);
    displayValue = formatPrice(value);
    if (target.value !== displayValue) {
      target.value = displayValue;
    }
  }

  $: {
    if (type === "price") {
      displayValue = formatPrice(String(value!));
    }
  }
</script>

{#if type === "checkbox"}
  <label class="q-check" for={id}>
    <input type="checkbox" {id} bind:checked={value as boolean} {...rest} />
    <span>{label}</span>
  </label>
{:else}
  <div class="q-field">
    {#if label}<label for={id} class="q-label">{label}</label>{/if}
    <div class="relative">
      {#if type === "textarea"}
        <textarea {id} bind:value {placeholder} class={finalClasses} aria-invalid={invalid} {...rest}
        ></textarea>
      {:else if type === "email"}
        <input
          type="email"
          {id}
          bind:value
          {placeholder}
          class={finalClasses} aria-invalid={invalid}
          {...rest}
        />
      {:else if type === "password"}
        <input
          type="password"
          {id}
          bind:value
          {placeholder}
          class={finalClasses} aria-invalid={invalid}
          {...rest}
        />
      {:else if type === "date"}
        <input
          type="date"
          {id}
          bind:value
          {placeholder}
          class={finalClasses} aria-invalid={invalid}
          {...rest}
        />
      {:else if type === "number"}
        <input
          type="text"
          {id}
          {value}
          on:input={handleNumberInput}
          {placeholder}
          class={finalClasses} aria-invalid={invalid}
          {...rest}
        />
      {:else if type === "price"}
        <input
          type="text"
          {id}
          value={displayValue}
          on:input={handlePriceInput}
          {placeholder}
          class={finalClasses} aria-invalid={invalid}
          {...rest}
        />
      {:else}
        <input
          type="text"
          {id}
          bind:value
          {placeholder}
          class={finalClasses} aria-invalid={invalid}
          {...rest}
        />
      {/if}
      <div class="absolute inset-y-0 right-0 flex items-center pr-3">
        <slot name="action" />
      </div>
    </div>
    {#if invalid}<span class="q-error">{error}</span>{/if}
  </div>
{/if}
