<script lang="ts">
  import type { Snippet } from "svelte";

  import { setFieldContext } from "./fieldContext.js";

  let {
    id: givenId,
    label,
    error,
    hint,
    class: className,
    children,
  }: {
    id?: string;
    label: string;
    error?: string;
    hint?: string;
    class?: string;
    children: Snippet;
  } = $props();

  const generatedId = $props.id();
  const id = $derived(givenId ?? generatedId);
  const messageId = $derived(`${id}-message`);

  setFieldContext({
    get id() {
      return id;
    },
    get describedBy() {
      return error || hint ? messageId : undefined;
    },
    get invalid() {
      return Boolean(error);
    },
  });
</script>

<div data-slot="field" class={["flex min-w-0 flex-col gap-1.5", className]}>
  <label for={id} class="text-sm font-medium">{label}</label>
  {@render children()}
  {#if error}
    <span id={messageId} class="text-sm text-danger">{error}</span>
  {:else if hint}
    <span id={messageId} class="max-w-prose text-xs text-muted">{hint}</span>
  {/if}
</div>
