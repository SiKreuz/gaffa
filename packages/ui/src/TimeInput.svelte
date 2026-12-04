<script lang="ts">
  import { untrack } from "svelte";
  import type { HTMLInputAttributes } from "svelte/elements";
  import { on } from "svelte/events";

  import { textAttributes } from "./attributes.js";
  import { control } from "./control.js";
  import type { ControlVariants } from "./control.js";
  import { getControlLocale } from "./controlLocale.js";
  import { controlAttributes, useField } from "./fieldContext.js";
  import { entryAttributes, resetWithForm, settle, systemPicker } from "./textEntry.js";
  import { TextEntry } from "./textEntry.svelte.js";
  import { isCompleteTime, parseTime, timeInput } from "./timeInput.js";

  type Props = ControlVariants &
    Omit<
      HTMLInputAttributes,
      "class" | "size" | "value" | "type" | "name" | "onchange" | "min" | "max" | "step"
    > & {
      class?: string;
      value?: string;
      name?: string;
      onchange?: (value: string) => void;
    };

  let {
    tone,
    size,
    class: className,
    value = $bindable(""),
    name,
    disabled,
    readonly,
    onchange,
    onkeydown,
    ...attributes
  }: Props = $props();

  const id = $props.id();
  const messageId = `${id}-message`;
  const initial = untrack(() => value);
  const locale = getControlLocale();
  const field = useField();
  const entry = new TextEntry({
    value: () => value,
    setValue: (next) => {
      value = next;
      onchange?.(next);
    },
    format: (time) => time,
    parse: parseTime,
    complete: isCompleteTime,
  });

  let input: HTMLInputElement;

  const message = $derived(entry.unreadable ? locale.labels.invalidTime : "");
  const rest = $derived(
    entryAttributes({
      field: controlAttributes(field),
      attributes: textAttributes(attributes),
      message: message === "" ? undefined : messageId,
      invalid: field?.invalid === true || entry.unreadable,
    }),
  );

  function keydown(event: KeyboardEvent & { currentTarget: HTMLInputElement }) {
    if (event.key === "Enter") {
      settle(event.currentTarget, entry.commit());
    }
    onkeydown?.(event);
  }

  function validity(node: HTMLInputElement) {
    node.setCustomValidity(message);
  }
</script>

<div class={timeInput({ class: className })}>
  <input
    {...rest}
    type="text"
    inputmode="decimal"
    autocomplete="off"
    placeholder={locale.labels.timePlaceholder}
    value={entry.text}
    {disabled}
    {readonly}
    data-slot="time-input"
    bind:this={input}
    class={control({ tone, size })}
    oninput={(event) => entry.type(event.currentTarget.value)}
    onblur={(event) => settle(event.currentTarget, entry.commit())}
    {@attach (node) => on(node, "keydown", keydown)}
    {@attach validity}
    {@attach resetWithForm(() => {
      entry.set(initial);
      return entry.text;
    })}
  />
  {#if !disabled && !readonly}
    <input
      type="time"
      class={systemPicker}
      {value}
      tabindex="-1"
      aria-hidden="true"
      onchange={(event) => settle(input, entry.set(event.currentTarget.value))}
    />
  {/if}
  {#if message !== ""}
    <span id={messageId} class="sr-only">{message}</span>
  {/if}
  {#if name !== undefined}
    <input type="hidden" {name} {value} {disabled} />
  {/if}
</div>
