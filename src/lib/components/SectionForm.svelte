<script lang="ts">
  import { enhance } from "$app/forms";
  import Button from "@gigorga/ui/Button.svelte";
  import Message from "@gigorga/ui/Message.svelte";
  import type { Snippet } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { allowed } from "#lib/user/access.svelte.js";

  let {
    action,
    children,
    extra,
    label,
    onsaved,
    oncancel,
  }: {
    action: string;
    children: Snippet;
    extra?: Snippet;
    label?: string;
    onsaved?: () => void;
    oncancel?: () => void;
  } = $props();

  let state = $state<"idle" | "saving" | "saved" | "error">("idle");
  let timer: ReturnType<typeof setTimeout> | undefined;

  const content = useIntlayer("SectionForm");
</script>

<form
  method="POST"
  {action}
  class="flex flex-col gap-5"
  use:enhance={() => {
    state = "saving";
    clearTimeout(timer);
    return async ({ result, update }) => {
      await update({ reset: false });
      state = result.type === "success" ? "saved" : "error";
      if (result.type === "success") onsaved?.();
      timer = setTimeout(() => (state = "idle"), 2500);
    };
  }}
>
  <fieldset disabled={!allowed("edit")} class="contents">
    {@render children()}
  </fieldset>
  {#if allowed("edit")}
    <div class="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
      {#if state === "saved" && !onsaved}
        <Message tone="success">{$content.saved}</Message>
      {:else if state === "error"}
        <Message tone="danger">{$content.checkInput}</Message>
      {/if}
      {#if extra}
        {@render extra()}
      {/if}
      {#if oncancel}
        <Button onclick={oncancel}>{$content.cancel}</Button>
      {/if}
      <Button type="submit" variant="primary" loading={state === "saving"}>
        {label ?? $content.save}
      </Button>
    </div>
  {/if}
</form>
