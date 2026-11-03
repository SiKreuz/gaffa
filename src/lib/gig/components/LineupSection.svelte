<script lang="ts">
  import Checkbox from "@gigorga/ui/Checkbox.svelte";
  import Input from "@gigorga/ui/Input.svelte";
  import Message from "@gigorga/ui/Message.svelte";
  import { ExternalLink, Mic } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ListEditor from "#lib/components/ListEditor.svelte";
  import OutboundLink from "#lib/components/OutboundLink.svelte";
  import Section from "#lib/components/Section.svelte";

  import type { SupportActInput } from "../gig.schema";
  import type { SupportAct } from "../gig.types";

  let {
    lineup,
    errors,
    editing = $bindable(false),
  }: { lineup: SupportAct[]; errors: Record<string, string>; editing?: boolean } = $props();

  const content = useIntlayer("LineupSection");

  const blank = (): SupportActInput => ({
    name: "",
    link: "",
    contact: "",
    stageTime: "",
    sharesBackline: false,
  });
</script>

<Section id="lineup" title={$content.title.value} icon={Mic} action="?/lineup" bind:editing>
  {#snippet summary()}
    <ul class="flex flex-col gap-2 text-sm">
      {#each lineup as act (act.id)}
        <li class="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <span class="w-12 text-muted tabular-nums">{act.stageTime || "–"}</span>
          <span class="font-medium">{act.name}</span>
          {#if act.link}
            <OutboundLink
              href={act.link}
              class="text-muted hover:text-accent"
              aria-label={$content.link.value}
            >
              <ExternalLink class="size-3.5" />
            </OutboundLink>
          {/if}
          {#if act.sharesBackline}<span class="chip">{$content.sharesBackline}</span>{/if}
          {#if act.contact}<span class="text-muted">{act.contact}</span>{/if}
        </li>
      {/each}
    </ul>
  {/snippet}
  {#snippet form()}
    <ListEditor name="acts" initial={lineup} {blank} addLabel={$content.addAct}>
      {#snippet row(item: SupportActInput)}
        <div class="grid gap-2 sm:grid-cols-[1fr_7rem]">
          <Input
            bind:value={item.name}
            placeholder={$content.name}
            aria-label={$content.name}
            required
          />
          <Input type="time" bind:value={item.stageTime} aria-label={$content.stageTime} />
          <Input
            bind:value={item.link}
            placeholder={$content.linkPlaceholder}
            aria-label={$content.link}
          />
          <Input
            bind:value={item.contact}
            placeholder={$content.contact}
            aria-label={$content.contact}
          />
          <Checkbox
            class="sm:col-span-2"
            label={$content.sharesBacklineWithUs}
            bind:checked={item.sharesBackline}
          />
        </div>
      {/snippet}
    </ListEditor>
    {#if errors.acts}<Message tone="danger">{errors.acts}</Message>{/if}
  {/snippet}
</Section>
