<script lang="ts">
  import { Calendar as CalendarIcon } from "@lucide/svelte";
  import { untrack } from "svelte";
  import type { HTMLInputAttributes } from "svelte/elements";
  import { on } from "svelte/events";

  import { textAttributes } from "./attributes.js";
  import { calendar, todayIso } from "./calendar.js";
  import { control } from "./control.js";
  import type { ControlVariants } from "./control.js";
  import { getControlLocale } from "./controlLocale.js";
  import {
    dateInput,
    dateProblem,
    datePattern,
    formatDate,
    isCompleteDate,
    parseDate,
  } from "./dateInput.js";
  import DateInputCalendar from "./DateInputCalendar.svelte";
  import { controlAttributes, useField } from "./fieldContext.js";
  import { entryAttributes, resetWithForm, settle, systemPicker } from "./textEntry.js";
  import { TextEntry } from "./textEntry.svelte.js";

  type Props = ControlVariants &
    Omit<
      HTMLInputAttributes,
      "class" | "size" | "value" | "type" | "name" | "min" | "max" | "onchange"
    > & {
      class?: string;
      value?: string;
      name?: string;
      min?: string;
      max?: string;
      onchange?: (value: string) => void;
    };

  let {
    tone,
    size,
    class: className,
    value = $bindable(""),
    name,
    min = "",
    max = "",
    disabled,
    readonly,
    onchange,
    onkeydown,
    ...attributes
  }: Props = $props();

  const id = $props.id();
  const panelId = `${id}-calendar`;
  const titleId = `${id}-calendar-title`;
  const messageId = `${id}-message`;
  const initial = untrack(() => value);
  const locale = getControlLocale();
  const field = useField();
  const styles = dateInput();
  const panelStyles = calendar();
  const pattern = $derived(datePattern(locale.tag));
  const entry = new TextEntry({
    value: () => value,
    setValue: (next) => {
      value = next;
      onchange?.(next);
    },
    format: (iso) => formatDate(iso, pattern),
    parse: (text) => parseDate(text, pattern, todayIso()),
    complete: (text) => isCompleteDate(text, pattern, todayIso()),
  });

  let open = $state(false);
  let input: HTMLInputElement;
  let panel: HTMLDivElement;

  const problem = $derived(dateProblem({ value, min, max, unreadable: entry.unreadable }));
  const message = $derived.by(() => {
    const { labels } = locale;
    if (problem === "unreadable") {
      return labels.invalidDate;
    }
    if (problem === "early") {
      return labels.notBefore(formatDate(min, pattern));
    }
    return problem === "late" ? labels.notAfter(formatDate(max, pattern)) : "";
  });
  const rest = $derived(
    entryAttributes({
      field: controlAttributes(field),
      attributes: textAttributes(attributes),
      message: message === "" ? undefined : messageId,
      invalid: field?.invalid === true || problem !== undefined,
    }),
  );

  function keydown(event: KeyboardEvent & { currentTarget: HTMLInputElement }) {
    if (event.key === "Enter") {
      settle(event.currentTarget, entry.commit());
    }
    onkeydown?.(event);
  }

  function pick(day: string) {
    const change = entry.set(day);
    close();
    settle(input, change);
  }

  function closeOnEscape(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
  }

  function close() {
    panel.hidePopover();
    input.focus();
  }

  function validity(node: HTMLInputElement) {
    node.setCustomValidity(message);
  }
</script>

<div class={styles.wrapper({ class: className })} style:anchor-name="--date-{id}">
  <input
    {...rest}
    type="text"
    inputmode="decimal"
    autocomplete="off"
    placeholder={locale.labels.datePlaceholder}
    value={entry.text}
    {disabled}
    {readonly}
    bind:this={input}
    data-slot="date-input"
    class={control({ tone, size, class: styles.input() })}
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
      type="date"
      class={systemPicker}
      {value}
      min={min || undefined}
      max={max || undefined}
      tabindex="-1"
      aria-hidden="true"
      onchange={(event) => settle(input, entry.set(event.currentTarget.value))}
    />
  {/if}
  <button
    type="button"
    class={styles.trigger()}
    popovertarget={panelId}
    aria-label={locale.labels.openCalendar}
    aria-expanded={open}
    disabled={disabled || readonly}
  >
    <CalendarIcon />
  </button>
  <div
    id={panelId}
    popover="auto"
    role="dialog"
    aria-labelledby={titleId}
    class={panelStyles.panel()}
    style:position-anchor="--date-{id}"
    bind:this={panel}
    {@attach (node) => on(node, "keydown", closeOnEscape)}
    ontoggle={(event) => (open = event.newState === "open")}
  >
    {#if open}
      <DateInputCalendar
        {value}
        {min}
        {max}
        tag={locale.tag}
        {titleId}
        previousMonth={locale.labels.previousMonth}
        nextMonth={locale.labels.nextMonth}
        onpick={pick}
      />
    {/if}
  </div>
  {#if message !== ""}
    <span id={messageId} class="sr-only">{message}</span>
  {/if}
  {#if name !== undefined}
    <input type="hidden" {name} {value} {disabled} />
  {/if}
</div>
