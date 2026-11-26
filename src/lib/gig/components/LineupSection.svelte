<script lang="ts">
  import { resolve } from "$app/paths";
  import Badge from "@gaffa/ui/Badge.svelte";
  import Checkbox from "@gaffa/ui/Checkbox.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import { ExternalLink, Mic } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ListEditor from "#lib/components/ListEditor.svelte";
  import Section from "#lib/components/Section.svelte";
  import { findByName } from "#lib/sort.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import type { SupportActInput } from "../gig.schema";
  import type { GigDetail, SupportAct } from "../gig.types";

  let {
    lineup,
    headliner = null,
    bandName = "",
    showTime = "",
    acts = [],
    errors,
    editing = $bindable(false),
  }: {
    lineup: SupportAct[];
    headliner?: GigDetail["headliner"];
    bandName?: string;
    showTime?: string;
    acts?: { name: string }[];
    errors: Record<string, string>;
    editing?: boolean;
  } = $props();

  const content = useIntlayer("LineupSection");
  const uid = $props.id();

  const blank = (): SupportActInput => ({ name: "", stageTime: "", sharesBackline: false });

  const initial = $derived(
    lineup.map(({ name, stageTime, sharesBackline }) => ({ name, stageTime, sharesBackline })),
  );
</script>

<Section id="lineup" title={$content.title.value} icon={Mic} action="?/lineup" bind:editing>
  {#snippet summary()}
    <ul class="flex flex-col gap-2 text-sm">
      {#if headliner}
        <li class="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <span class="w-12 text-muted tabular-nums">–</span>
          {#if allowed("band")}
            <Link
              href={resolve("/acts/[id]", { id: headliner.id })}
              variant="quiet"
              class="font-medium">{headliner.name}</Link
            >
          {:else}
            <span class="font-medium">{headliner.name}</span>
          {/if}
          <Badge tone="accent">{$content.headliner}</Badge>
        </li>
        <li class="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <span class="w-12 text-muted tabular-nums">{showTime || "–"}</span>
          <span class="font-medium">{bandName}</span>
          <span class="text-muted">{$content.us}</span>
        </li>
      {/if}
      {#each lineup as act (act.id)}
        <li class="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <span class="w-12 text-muted tabular-nums">{act.stageTime || "–"}</span>
          {#if allowed("band")}
            <Link
              href={resolve("/acts/[id]", { id: act.actId })}
              variant="quiet"
              class="font-medium">{act.name}</Link
            >
          {:else}
            <span class="font-medium">{act.name}</span>
          {/if}
          {#if act.link}
            <Link
              href={act.link}
              external
              variant="quiet"
              muted
              aria-label={$content.linkTo({ name: act.name })}
            >
              <ExternalLink class="size-3.5" />
            </Link>
          {/if}
          {#if act.sharesBackline}<Badge>{$content.sharesBackline}</Badge>{/if}
        </li>
      {/each}
    </ul>
  {/snippet}
  {#snippet form()}
    <ListEditor name="acts" {initial} {blank} addLabel={$content.addAct}>
      {#snippet row(item: SupportActInput)}
        <div class="grid gap-2 sm:grid-cols-[1fr_7rem]">
          <Input
            bind:value={item.name}
            placeholder={$content.name}
            aria-label={$content.name}
            list="{uid}-acts"
            autocomplete="off"
            required
          />
          <Input type="time" bind:value={item.stageTime} aria-label={$content.stageTime} />
          {#if item.name.trim() && findByName(acts, item.name) === undefined}
            <p class="text-sm text-muted sm:col-span-2">{$content.newAct}</p>
          {/if}
          <Checkbox
            class="sm:col-span-2"
            label={$content.sharesBacklineWithUs}
            bind:checked={item.sharesBackline}
          />
        </div>
      {/snippet}
    </ListEditor>
    <datalist id="{uid}-acts">
      {#each acts as act (act.name)}
        <option value={act.name}></option>
      {/each}
    </datalist>
    {#if errors.acts}<Message tone="danger">{errors.acts}</Message>{/if}
  {/snippet}
</Section>
