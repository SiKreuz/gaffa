<script lang="ts">
  import type { Snippet } from "svelte";

  let {
    message,
    label,
    formaction,
    children,
  }: { message: string; label: string; formaction?: string; children?: Snippet } = $props();

  const messageId = $props.id();
  let dialog: HTMLDialogElement;

  function closeOnBackdrop(event: MouseEvent) {
    if (event.target === dialog) dialog.close();
  }
</script>

<button
  type="button"
  class="btn h-9 btn-danger px-3"
  onclick={() => dialog.showModal()}
  aria-label={label}
>
  {#if children}
    {@render children()}
  {:else}
    {label}
  {/if}
</button>

<dialog
  bind:this={dialog}
  aria-labelledby={messageId}
  class="m-auto w-full max-w-sm card bg-surface text-text backdrop:bg-overlay"
  onclick={closeOnBackdrop}
>
  <div class="flex flex-col gap-5 p-5">
    <p id={messageId} class="text-base font-medium">{message}</p>
    <div class="flex justify-end gap-2">
      <button type="button" class="btn btn-ghost" onclick={() => dialog.close()}>Abbrechen</button>
      <button type="submit" class="btn btn-danger" {formaction} onclick={() => dialog.close()}>
        {label}
      </button>
    </div>
  </div>
</dialog>
