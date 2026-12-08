<script lang="ts" generics="K extends string">
  import { ChevronDown, Plus, Search, X } from "@lucide/svelte";
  import { tick } from "svelte";
  import type { Snippet } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";
  import { on } from "svelte/events";

  import { textAttributes } from "./attributes.js";
  import { combobox, matchOptions, offersCreate } from "./combobox.js";
  import type { ComboboxCreate, ComboboxOption } from "./combobox.js";
  import { control } from "./control.js";
  import type { ControlVariants } from "./control.js";
  import { holdsOpenPopover } from "./dismissGuard.js";
  import { controlAttributes, useField } from "./fieldContext.js";

  type Props = ControlVariants &
    Omit<
      HTMLButtonAttributes,
      "class" | "value" | "type" | "name" | "onchange" | "children" | "placeholder" | "aria-label"
    > & {
      label?: string;
      options: ComboboxOption<K>[];
      chosen?: ComboboxOption<K>;
      value?: K | null;
      name?: string;
      placeholder?: string;
      searchLabel: string;
      emptyText: string;
      statusText?: string;
      title: string;
      closeLabel: string;
      clearLabel?: string;
      createLabel?: (query: string) => string;
      create?: Snippet<[ComboboxCreate<K>]>;
      footer?: Snippet;
      oncreate?: (step: ComboboxCreate<K>) => void;
      onchange?: (value: K | null) => void;
      onsearch?: (query: string) => void;
      class?: string;
    };

  let {
    label,
    options,
    chosen,
    value = $bindable(null),
    name,
    placeholder = "",
    searchLabel,
    emptyText,
    statusText = "",
    title,
    closeLabel,
    clearLabel,
    createLabel,
    create,
    footer,
    oncreate,
    onchange,
    onsearch,
    tone,
    size,
    class: className,
    ...attributes
  }: Props = $props();

  const panelId = $props.id();
  const anchor = `--combobox-${panelId}`;
  const listId = `${panelId}-list`;
  const textId = `${panelId}-text`;
  const labelId = `${panelId}-label`;
  const createId = `${panelId}-create`;
  const optionId = (index: number) => `${panelId}-option-${index}`;

  const field = useField();
  const styles = combobox();
  const selected = $derived(
    options.find((option) => option.value === value) ??
      (chosen?.value === value ? chosen : undefined),
  );
  const fieldAttributes = $derived(controlAttributes(field));
  const naming = $derived(
    label === undefined
      ? {
          "aria-describedby": [fieldAttributes["aria-describedby"], textId]
            .filter(Boolean)
            .join(" "),
        }
      : { "aria-labelledby": `${labelId} ${textId}` },
  );
  const rest = $derived({ ...fieldAttributes, ...textAttributes(attributes), ...naming });
  const clearable = $derived(clearLabel !== undefined && value !== null);
  const triggerClasses = $derived(
    control({ tone, size, class: styles.trigger({ clearable, class: className }) }),
  );

  let open = $state(false);
  let creating = $state(false);
  let query = $state("");
  let active = $state(0);
  let trigger: HTMLButtonElement;
  let panel: HTMLDivElement;
  let search: HTMLInputElement | undefined = $state();
  let step: HTMLDivElement | undefined = $state();

  const matches = $derived(onsearch === undefined ? matchOptions(options, query) : options);
  const canCreate = $derived(
    createLabel !== undefined &&
      (create !== undefined || oncreate !== undefined) &&
      offersCreate(options, query),
  );
  const count = $derived(matches.length + (canCreate ? 1 : 0));
  const activeId = $derived.by(() => {
    if (count === 0) {
      return;
    }
    const index = Math.min(active, count - 1);
    return index < matches.length ? optionId(index) : createId;
  });
  const createStep: ComboboxCreate<K> = {
    get query() {
      return query.trim();
    },
    back,
    select,
  };

  function select(next: K) {
    value = next;
    onchange?.(next);
    panel.hidePopover();
    trigger.focus();
  }

  function clear() {
    value = null;
    onchange?.(null);
    trigger.focus();
  }

  async function startCreate() {
    if (create === undefined) {
      oncreate?.(createStep);
      return;
    }
    creating = true;
    await tick();
    step?.querySelector<HTMLElement>("input, textarea, select, button")?.focus();
  }

  async function back() {
    creating = false;
    await tick();
    search?.focus();
  }

  async function pick(index: number) {
    const option = matches[index];
    if (option === undefined) {
      await startCreate();
      return;
    }
    select(option.value);
  }

  function showActive() {
    if (activeId !== undefined) {
      document.querySelector(`#${activeId}`)?.scrollIntoView({ block: "nearest" });
    }
  }

  function move(event: KeyboardEvent) {
    const steps: Record<string, number> = {
      ArrowDown: active + 1,
      ArrowUp: active - 1 + count,
      Home: 0,
      End: count - 1,
    };
    const next = steps[event.key];
    if (next === undefined || count === 0) {
      return;
    }
    event.preventDefault();
    active = next % count;
    showActive();
  }

  async function onkeydown(event: KeyboardEvent) {
    if (event.key === "Enter") {
      event.preventDefault();
      if (count > 0) {
        await pick(active);
      }
      return;
    }
    move(event);
  }

  function reset(event: ToggleEvent) {
    creating = false;
    if (event.newState !== "open") {
      return;
    }
    query = "";
    onsearch?.("");
    active = Math.max(
      0,
      options.findIndex((option) => option.value === value),
    );
  }

  function onToggle(event: ToggleEvent) {
    open = event.newState === "open";
    if (open) {
      search?.focus();
    }
  }

  function close() {
    if (open && !creating) {
      panel.hidePopover();
    }
  }

  function closeWhenFocusLeaves(event: FocusEvent) {
    const next = event.relatedTarget;
    if (next instanceof Node && next !== trigger && !panel.contains(next)) {
      close();
    }
  }

  function isOutside(target: EventTarget | null): boolean {
    return target instanceof Node && !panel.contains(target) && !trigger.contains(target);
  }

  function closeOnOutsidePress() {
    let pressed: EventTarget | null = null;
    const offs = [
      on(document, "pointerdown", (event) => {
        pressed = isOutside(event.target) ? event.target : null;
      }),
      on(document, "pointercancel", () => {
        pressed = null;
      }),
      on(document, "pointerup", (event) => {
        if (pressed !== null && event.target === pressed) {
          close();
        }
        pressed = null;
      }),
    ];
    return () => {
      for (const off of offs) {
        off();
      }
    };
  }

  function closeOnEscape(node: HTMLElement) {
    return on(node, "keydown", (event) => {
      if (event.key !== "Escape" || event.defaultPrevented || !open || holdsOpenPopover(panel)) {
        return;
      }
      event.preventDefault();
      if (!creating) {
        close();
        trigger.focus();
      }
    });
  }

  function keepCreateStep(event: MouseEvent) {
    if (open && creating) {
      event.preventDefault();
    }
  }

  function keepFocus(event: PointerEvent) {
    event.preventDefault();
  }
</script>

<div class={styles.wrapper()} {@attach closeOnEscape}>
  {#if label !== undefined}<span id={labelId} class="sr-only">{String(label)}</span>{/if}
  <button
    {...rest}
    bind:this={trigger}
    type="button"
    popovertarget={panelId}
    aria-expanded={open}
    data-slot="combobox"
    class={triggerClasses}
    style:anchor-name={anchor}
    onclick={keepCreateStep}
    onfocusout={closeWhenFocusLeaves}
  >
    <span id={textId} class={styles.text()}>
      {#if selected === undefined}
        <span class={styles.label({ empty: true })}>{String(placeholder)}</span>
      {:else}
        <span class={styles.label()}>{selected.label}</span>
        {#if selected.detail}<span class={styles.detail()}>{selected.detail}</span>{/if}
      {/if}
    </span>
    <ChevronDown />
  </button>
  {#if clearable}
    <button type="button" class={styles.clear()} aria-label={String(clearLabel)} onclick={clear}>
      <X />
    </button>
  {/if}
  {#if name !== undefined}<input type="hidden" {name} value={value ?? ""} />{/if}

  <div
    bind:this={panel}
    id={panelId}
    popover="manual"
    class={styles.panel()}
    style:position-anchor={anchor}
    onbeforetoggle={reset}
    ontoggle={onToggle}
    onfocusout={closeWhenFocusLeaves}
    {@attach closeOnOutsidePress}
  >
    <div class={styles.header()}>
      <button
        type="button"
        class={styles.close()}
        popovertarget={panelId}
        popovertargetaction="hide"
        aria-label={String(closeLabel)}
      >
        <X />
      </button>
      <p class={styles.title()}>{String(title)}</p>
    </div>
    {#if creating && create !== undefined}
      <div bind:this={step} class={styles.step()}>{@render create(createStep)}</div>
    {:else}
      <div class={styles.search()}>
        <Search />
        <input
          bind:this={search}
          bind:value={query}
          oninput={() => {
            active = 0;
            onsearch?.(query);
          }}
          {onkeydown}
          role="combobox"
          aria-expanded={count > 0}
          aria-controls={count > 0 ? listId : undefined}
          aria-autocomplete="list"
          aria-activedescendant={activeId}
          aria-label={String(searchLabel)}
          placeholder={String(searchLabel)}
          autocomplete="off"
          class={styles.input()}
        />
      </div>
      <p role="status" class={styles.empty({ hidden: matches.length > 0 })}>
        {matches.length === 0 ? String(emptyText) : String(statusText)}
      </p>
      {#if count > 0}
        <ul id={listId} role="listbox" aria-label={String(title)} class={styles.list()}>
          {#each matches as option, index (option.value)}
            <li
              id={optionId(index)}
              role="option"
              tabindex="-1"
              aria-selected={index === active}
              class={styles.option()}
              onpointerdown={keepFocus}
              onclick={() => pick(index)}
              {onkeydown}
            >
              <span>{option.label}</span>
              {#if option.detail}<span class={styles.optionDetail()}>{option.detail}</span>{/if}
            </li>
          {/each}
          {#if canCreate && createLabel !== undefined}
            <li
              id={createId}
              role="option"
              tabindex="-1"
              aria-selected={active === matches.length}
              class={styles.create()}
              onpointerdown={keepFocus}
              onclick={() => pick(matches.length)}
              {onkeydown}
            >
              <Plus />{createLabel(query.trim())}
            </li>
          {/if}
        </ul>
      {/if}
      {#if footer !== undefined}<div class={styles.footer()}>{@render footer()}</div>{/if}
    {/if}
  </div>
</div>
