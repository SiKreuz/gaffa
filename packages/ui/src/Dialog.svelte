<script lang="ts">
  import type { Snippet } from "svelte";

  let {
    open = $bindable(false),
    title,
    class: className,
    children,
    actions,
  }: {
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

  function closeOnBackdrop(event: MouseEvent) {
    if (event.target === dialog) {
      open = false;
    }
  }
</script>

<dialog
  bind:this={dialog}
  aria-labelledby={titleId}
  data-slot="dialog"
  class={[
    "m-auto w-full max-w-sm rounded-xl border border-border bg-surface text-text backdrop:bg-overlay",
    className,
  ]}
  onclick={closeOnBackdrop}
  onclose={() => (open = false)}
>
  <div class="flex flex-col gap-5 p-5">
    <p id={titleId} class="text-base font-medium">{title}</p>
    {@render children?.()}
    {#if actions}
      <div class="flex justify-end gap-2">{@render actions()}</div>
    {/if}
  </div>
</dialog>
