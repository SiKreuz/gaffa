<script lang="ts">
  import Button from "@gigorga/ui/Button.svelte";
  import IconButton from "@gigorga/ui/IconButton.svelte";
  import Message from "@gigorga/ui/Message.svelte";
  import { Check, Pencil } from "@lucide/svelte";
  import type { Component, Snippet } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { allowed } from "#lib/user/access.svelte.js";

  import CollapseToggle from "./CollapseToggle.svelte";
  import SectionForm from "./SectionForm.svelte";

  let {
    id,
    title,
    icon: Icon,
    action,
    editing = $bindable(false),
    summary,
    form,
    formExtra,
    meta,
    collapsible = false,
  }: {
    id: string;
    title: string;
    icon: Component<{ class?: string }>;
    action?: string;
    editing?: boolean;
    summary: Snippet;
    form: Snippet;
    formExtra?: Snippet;
    meta?: Snippet;
    collapsible?: boolean;
  } = $props();

  let saved = $state(false);
  let collapsed = $state(false);
  const bodyId = $derived(`${id}-body`);

  function onsaved() {
    editing = false;
    saved = true;
    setTimeout(() => (saved = false), 2500);
  }

  const content = useIntlayer("Section");
</script>

<section {id} class="scroll-mt-24 card">
  <div class={["flex items-center gap-3 px-5 py-4 sm:px-6", editing && "border-b border-border"]}>
    <span
      class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent"
    >
      <Icon class="size-4" />
    </span>
    <h2 class="min-w-0 flex-1 font-semibold tracking-tight">{title}</h2>
    {#if meta && !editing}
      <span class="text-sm text-muted">{@render meta()}</span>
    {/if}
    {#if saved && !editing}
      <Message tone="success"
        ><Check />
        {$content.saved}
      </Message>
    {/if}
    {#if !editing && allowed("edit")}
      <IconButton
        label={$content.editTitle({ title: String(title) })}
        title={$content.edit}
        onclick={() => (editing = true)}
      >
        <Pencil />
      </IconButton>
    {/if}
    {#if collapsible && !editing}
      <CollapseToggle {title} controls={bodyId} bind:collapsed />
    {/if}
  </div>
  {#if editing}
    <div class="p-5 sm:p-6">
      {#if action}
        <SectionForm {action} extra={formExtra} {onsaved} oncancel={() => (editing = false)}>
          {@render form()}
        </SectionForm>
      {:else}
        <div class="flex flex-col gap-5">
          {@render form()}
          <div class="flex justify-end border-t border-border pt-4">
            <Button variant="primary" onclick={() => (editing = false)}>
              {$content.done}
            </Button>
          </div>
        </div>
      {/if}
    </div>
  {:else}
    <div id={bodyId} class="px-5 pb-5 sm:px-6" hidden={collapsed}>
      {#if !collapsed}
        {@render summary()}
      {/if}
    </div>
  {/if}
</section>
