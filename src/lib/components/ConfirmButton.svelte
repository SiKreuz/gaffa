<script lang="ts">
  import type { ButtonVariants } from "@gaffa/ui/button.js";
  import Button from "@gaffa/ui/Button.svelte";
  import Dialog from "@gaffa/ui/Dialog.svelte";
  import type { Snippet } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  let {
    message,
    label,
    formaction,
    destructive = true,
    size = "md",
    children,
  }: {
    message: string;
    label: string;
    formaction?: string;
    destructive?: boolean;
    size?: ButtonVariants["size"];
    children?: Snippet;
  } = $props();

  let open = $state(false);

  const content = useIntlayer("ConfirmButton");
</script>

<Button
  variant={destructive ? "danger" : "secondary"}
  {size}
  onclick={() => (open = true)}
  aria-label={label}
>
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
      variant={destructive ? "danger" : "primary"}
      {formaction}
      formnovalidate
      onclick={() => (open = false)}
    >
      {label}
    </Button>
  {/snippet}
</Dialog>
