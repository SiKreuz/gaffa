<script lang="ts" generics="K extends string">
  import { ChevronDown } from "@lucide/svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";

  import { textAttributes } from "./attributes.js";
  import Checkbox from "./Checkbox.svelte";
  import { control } from "./control.js";
  import type { ControlVariants } from "./control.js";
  import { controlAttributes, useField } from "./fieldContext.js";
  import { multiSelect } from "./multiSelect.js";

  type Option = { value: K; label: string };

  type Props = ControlVariants &
    Omit<
      HTMLButtonAttributes,
      "class" | "value" | "type" | "onchange" | "children" | "aria-label"
    > & {
      label?: string;
      options: Option[];
      value?: K[];
      placeholder?: string;
      onchange?: (value: K[]) => void;
      onclose?: () => void;
      class?: string;
    };

  let {
    label,
    "aria-labelledby": labelledBy,
    options,
    value = $bindable([]),
    placeholder = "",
    onchange,
    onclose,
    tone,
    size,
    class: className,
    ...attributes
  }: Props = $props();

  const popoverId = $props.id();
  const anchor = `--multi-select-${popoverId}`;
  const labelId = `${popoverId}-label`;
  const textId = `${popoverId}-text`;
  const nameSource = $derived(labelledBy ?? (label === undefined ? undefined : labelId));
  const field = useField();
  const fieldAttributes = $derived(controlAttributes(field));
  const naming = $derived(
    nameSource === undefined
      ? {
          "aria-describedby": [fieldAttributes["aria-describedby"], textId]
            .filter(Boolean)
            .join(" "),
        }
      : { "aria-labelledby": `${nameSource} ${textId}` },
  );
  const rest = $derived({ ...fieldAttributes, ...textAttributes(attributes), ...naming });
  const styles = multiSelect();
  const triggerClasses = $derived(
    control({ tone, size, class: styles.trigger({ class: className }) }),
  );
  const chosen = $derived(
    options
      .filter((option) => value.includes(option.value))
      .map((option) => String(option.label))
      .join(", "),
  );
  let open = $state(false);
  let trigger: HTMLButtonElement;
  let popover: HTMLDivElement;

  function choose(key: K, on: boolean) {
    value = options
      .map((option) => option.value)
      .filter((option) => (option === key ? on : value.includes(option)));
    onchange?.(value);
  }

  function toggle(event: ToggleEvent) {
    open = event.newState === "open";
    if (!open) {
      onclose?.();
    }
  }

  function closeWhenFocusLeaves(event: FocusEvent) {
    const next = event.relatedTarget;
    if (open && next instanceof Node && next !== trigger && !popover.contains(next)) {
      popover.hidePopover();
    }
  }
</script>

{#if label !== undefined}<span id={labelId} class="sr-only">{String(label)}</span>{/if}

<button
  {...rest}
  bind:this={trigger}
  type="button"
  popovertarget={popoverId}
  aria-expanded={open}
  data-slot="multi-select"
  class={triggerClasses}
  style:anchor-name={anchor}
  onfocusout={closeWhenFocusLeaves}
>
  <span id={textId} class={styles.text({ empty: chosen === "" })}
    >{chosen || String(placeholder)}</span
  >
  <ChevronDown />
</button>

<div
  bind:this={popover}
  id={popoverId}
  popover="auto"
  role="group"
  aria-labelledby={nameSource ?? field?.id}
  class={styles.popover()}
  style:position-anchor={anchor}
  ontoggle={toggle}
  onfocusout={closeWhenFocusLeaves}
>
  {#each options as option (option.value)}
    <div class={styles.option()}>
      <Checkbox
        label={option.label}
        checked={value.includes(option.value)}
        onchange={(event: Event & { currentTarget: HTMLInputElement }) =>
          choose(option.value, event.currentTarget.checked)}
        class="px-2.5 py-1.5"
      />
    </div>
  {/each}
</div>
