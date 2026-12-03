<script lang="ts">
  import type { Snippet } from "svelte";

  import { dialog as dialogClasses } from "./dialog.js";
  import type { DialogVariants } from "./dialog.js";

  let {
    open = $bindable(false),
    title,
    size,
    class: className,
    children,
    actions,
  }: DialogVariants & {
    open?: boolean;
    title: string;
    class?: string;
    children?: Snippet;
    actions?: Snippet;
  } = $props();

  const titleId = $props.id();
  let dialog: HTMLDialogElement;

  $effect(() => {
    if (open && !dialog.open) {
      dialog.showModal();
    }
    if (!open && dialog.open) {
      dialog.close();
    }
  });

  function closeOnOwnEvent(event: Event) {
    if (event.target === dialog) {
      open = false;
    }
  }

  // The close event is queued, so it may arrive after the dialog was reopened or removed.
  function syncClosed({ currentTarget }: Event & { currentTarget: HTMLDialogElement }) {
    const { isConnected, open: isOpen } = currentTarget;
    if (isConnected) {
      open = isOpen;
    }
  }
</script>

<dialog
  bind:this={dialog}
  aria-labelledby={titleId}
  data-slot="dialog"
  class={dialogClasses({ size, class: className })}
  onclick={closeOnOwnEvent}
  oncancel={closeOnOwnEvent}
  onclose={syncClosed}
>
  <div class="flex flex-col gap-5 p-5">
    <p id={titleId} class="text-base font-medium">{title}</p>
    {@render children?.()}
    {#if actions}
      <div class="flex justify-end gap-2">{@render actions()}</div>
    {/if}
  </div>
</dialog>
