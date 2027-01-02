<script lang="ts">
  import { resolve } from "$app/paths";
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import IconTile from "@gaffa/ui/IconTile.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { ChevronRight, Guitar, Plus } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ActFields from "#lib/act/components/ActFields.svelte";
  import CreateForm from "#lib/components/CreateForm.svelte";
  import { allowed } from "#lib/user/access.svelte.js";

  let { data, form } = $props();
  let creating = $state(false);

  const content = useIntlayer("ActsPage");
</script>

<svelte:head>
  <title>{$content.title} · Gaffa</title>
</svelte:head>

<div class="flex flex-col gap-6">
  <div class="flex items-center justify-between gap-4">
    <PageTitle>{$content.title}</PageTitle>
    {#if !creating && !form && allowed("edit")}
      <Button variant="primary" onclick={() => (creating = true)}>
        <Plus />
        {$content.newAct}
      </Button>
    {/if}
  </div>

  {#if creating || form}
    <CreateForm
      title={$content.newAct}
      cancelHref={resolve("/acts")}
      oncancel={() => (creating = false)}
    >
      <ActFields values={form?.values} errors={form?.errors} />
    </CreateForm>
  {/if}

  {#if data.acts.length > 0}
    <Card divided>
      {#each data.acts as act (act.id)}
        <a
          href={resolve("/acts/[id]", { id: act.id })}
          class="group flex items-center gap-4 px-5 py-3.5 hover:bg-surface-2"
        >
          <IconTile size="md"><Guitar /></IconTile>
          <div class="min-w-0 flex-1">
            <div class="font-medium">{act.name}</div>
            <div class="text-sm text-muted">{act.city}</div>
          </div>
          <ChevronRight class="size-4 text-muted" />
        </a>
      {/each}
    </Card>
  {:else if !creating}
    <p class="text-sm text-muted">{$content.empty}</p>
  {/if}
</div>
