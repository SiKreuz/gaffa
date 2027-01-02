<script lang="ts">
  import { resolve } from "$app/paths";
  import Button from "@gaffa/ui/Button.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { Plus } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import CreateForm from "#lib/components/CreateForm.svelte";
  import FestivalFields from "#lib/festival/components/FestivalFields.svelte";
  import FestivalList from "#lib/festival/components/FestivalList.svelte";
  import { allowed } from "#lib/user/access.svelte.js";

  let { data, form } = $props();
  let creating = $state(false);

  const content = useIntlayer("FestivalsPage");
</script>

<svelte:head>
  <title>{$content.title} · Gaffa</title>
</svelte:head>

<div class="flex flex-col gap-6">
  <div class="flex items-center justify-between gap-4">
    <div>
      <PageTitle>{$content.title}</PageTitle>
      <p class="hidden text-sm text-muted sm:block">{$content.subtitle}</p>
    </div>
    {#if !creating && !form && allowed("edit")}
      <Button variant="primary" onclick={() => (creating = true)}>
        <Plus />
        {$content.newFestival}
      </Button>
    {/if}
  </div>

  {#if creating || form}
    <CreateForm
      title={$content.newFestival}
      cancelHref={resolve("/festivals")}
      oncancel={() => (creating = false)}
    >
      <FestivalFields venues={data.venues} values={form?.values} errors={form?.errors} />
    </CreateForm>
  {/if}

  <FestivalList festivals={data.festivals} />
</div>
