<script lang="ts">
  import Button from "@gigorga/ui/Button.svelte";
  import Dialog from "@gigorga/ui/Dialog.svelte";
  import type { Snippet } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  let {
    message,
    label,
    formaction,
    children,
  }: { message: string; label: string; formaction?: string; children?: Snippet } = $props();

  let open = $state(false);

  const content = useIntlayer("ConfirmButton");
</script>

<Button variant="danger" size="md" onclick={() => (open = true)} aria-label={label}>
  {#if children}
    {@render children()}
  {:else}
    {label}
  {/if}
</Button>

<Dialog bind:open title={message}>
  {#snippet actions()}
    <Button onclick={() => (open = false)}>{$content.cancel}</Button>
    <Button
      type="submit"
      variant="danger"
      {formaction}
      formnovalidate
      onclick={() => (open = false)}
    >
      {label}
    </Button>
  {/snippet}
</Dialog>
