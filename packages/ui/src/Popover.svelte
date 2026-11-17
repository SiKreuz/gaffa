<script lang="ts">
  import type { Snippet } from "svelte";

  import { popover } from "./popover.js";
  import type { PopoverTrigger } from "./popover.js";

  let {
    label,
    trigger,
    children,
    class: className,
  }: {
    label: string;
    trigger: Snippet<[PopoverTrigger]>;
    children: Snippet;
    class?: string;
  } = $props();

  const id = $props.id();
  const anchor = `--popover-${id}`;
  let open = $state(false);

  function closeWhenFocusLeaves(event: FocusEvent & { currentTarget: HTMLDivElement }) {
    const next = event.relatedTarget;
    const panel = event.currentTarget;
    const backToTrigger = next instanceof Element && next.getAttribute("popovertarget") === id;
    if (open && next instanceof Node && !panel.contains(next) && !backToTrigger) {
      panel.hidePopover();
    }
  }
</script>

{@render trigger({ popovertarget: id, "aria-expanded": open, style: `anchor-name: ${anchor}` })}

<div
  {id}
  popover="auto"
  role="group"
  aria-label={String(label)}
  data-slot="popover"
  class={popover({ class: className })}
  style:position-anchor={anchor}
  ontoggle={(event) => (open = event.newState === "open")}
  onfocusout={closeWhenFocusLeaves}
>
  {@render children()}
</div>
