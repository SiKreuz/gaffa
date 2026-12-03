<script lang="ts">
  import { X } from "@lucide/svelte";
  import type { Snippet } from "svelte";

  import IconButton from "./IconButton.svelte";

  let {
    open = $bindable(false),
    title,
    closeLabel,
    class: className,
    children,
  }: {
    open?: boolean;
    title: string;
    closeLabel: string;
    class?: string;
    children?: Snippet;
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

  // The close event is queued, so it may arrive after the sheet was reopened or removed.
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
  data-slot="sheet"
  class={[
    "my-0 mr-0 ml-auto h-dvh max-h-dvh w-full max-w-md border-l border-border bg-surface text-text backdrop:bg-overlay sm:rounded-l-xl",
    className,
  ]}
  onclick={closeOnOwnEvent}
  oncancel={closeOnOwnEvent}
  onclose={syncClosed}
>
  <div class="flex h-full flex-col">
    <div class="flex items-center gap-3 border-b border-border px-5 py-4">
      <p id={titleId} class="flex-1 text-base font-semibold">{title}</p>
      <IconButton label={closeLabel} onclick={() => (open = false)}><X /></IconButton>
    </div>
    <div class="flex flex-1 flex-col gap-5 overflow-y-auto overscroll-contain p-5">
      {@render children?.()}
    </div>
  </div>
</dialog>
