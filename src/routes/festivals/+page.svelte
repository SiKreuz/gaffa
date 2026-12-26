<script lang="ts">
  import { enhance } from "$app/forms";
  import { resolve } from "$app/paths";
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { Plus } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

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
    <Card padding="lg">
      <form method="POST" action="?/create" {@attach enhance()} class="flex flex-col gap-4">
        <h2 class="font-semibold">{$content.newFestival}</h2>
        <FestivalFields venues={data.venues} values={form?.values} errors={form?.errors} />
        <div class="flex justify-end gap-2">
          <Button href={resolve("/festivals")} onclick={() => (creating = false)}>
            {$content.cancel}
          </Button>
          <Button type="submit" variant="primary">{$content.create}</Button>
        </div>
      </form>
    </Card>
  {/if}

  <FestivalList festivals={data.festivals} />
</div>
