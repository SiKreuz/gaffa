<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import CardBody from "@gaffa/ui/CardBody.svelte";
  import CardHeader from "@gaffa/ui/CardHeader.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import { Check, ChevronRight, Pencil } from "@lucide/svelte";
  import type { Component, Snippet } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { allowed, mayPost } from "#lib/user/access.svelte.js";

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
    link,
    collapsible = false,
    editable = action === undefined ? allowed("edit") : mayPost(action),
  }: {
    id: string;
    title: string;
    icon: Component<{ class?: string }>;
    action?: string;
    editing?: boolean;
    summary?: Snippet;
    form: Snippet;
    formExtra?: Snippet;
    meta?: Snippet;
    link?: { href: string; label: string };
    collapsible?: boolean;
    editable?: boolean;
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

<Card as="section" {id} class="scroll-mt-24">
  <CardHeader {title} icon={Icon} divider={editing} class="flex-wrap gap-y-1 sm:flex-nowrap">
    {#snippet actions()}
      {#if meta && !editing}
        <span
          class="order-last basis-full pl-11 text-sm text-muted empty:hidden sm:order-none sm:basis-auto sm:pl-0"
        >
          {@render meta()}
        </span>
      {/if}
      {#if saved && !editing}
        <Message tone="success">
          <Check />
          {$content.saved}
        </Message>
      {/if}
      {#if !editing && editable}
        <IconButton
          label={$content.editTitle({ title: String(title) })}
          title={$content.edit}
          onclick={() => (editing = true)}
        >
          <Pencil />
        </IconButton>
      {/if}
      {#if link && !editing}
        <IconButton href={link.href} label={link.label} title={link.label}>
          <ChevronRight />
        </IconButton>
      {/if}
      {#if collapsible && !editing}
        <CollapseToggle {title} controls={bodyId} bind:collapsed />
      {/if}
    {/snippet}
  </CardHeader>
  {#if editing}
    <CardBody>
      {#if action}
        <SectionForm
          {action}
          {editable}
          extra={formExtra}
          {onsaved}
          oncancel={() => (editing = false)}
        >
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
    </CardBody>
  {:else if summary}
    <CardBody id={bodyId} hidden={collapsed}>
      {#if !collapsed}
        {@render summary()}
      {/if}
    </CardBody>
  {/if}
</Card>
