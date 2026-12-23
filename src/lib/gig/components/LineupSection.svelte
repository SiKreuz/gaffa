<script lang="ts">
  import { resolve } from "$app/paths";
  import Badge from "@gaffa/ui/Badge.svelte";
  import Checkbox from "@gaffa/ui/Checkbox.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import TimeInput from "@gaffa/ui/TimeInput.svelte";
  import { ExternalLink, Mic } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ActPicker from "#lib/act/components/ActPicker.svelte";
  import ListEditor from "#lib/components/ListEditor.svelte";
  import Section from "#lib/components/Section.svelte";
  import { useFormat } from "#lib/i18n/context.js";
  import type { ActId } from "#lib/ids.js";
  import { withCreated } from "#lib/quickCreate.js";
  import type { Created } from "#lib/quickCreate.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import type { SupportActInput } from "../gig.schema";
  import type { GigDetail, SupportAct } from "../gig.types";

  type LineupRow = Omit<SupportActInput, "actId" | "fee"> & { actId: ActId | ""; fee: string };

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
    acts?: { id: ActId; name: string; city?: string }[];
    errors: Record<string, string>;
    editing?: boolean;
  } = $props();

  const content = useIntlayer("LineupSection");
  const format = useFormat();
  let created: Created<ActId>[] = $state([]);
  const known = $derived(
    withCreated(acts, [...created, ...lineup.map((row) => ({ id: row.actId, name: row.name }))]),
  );

  const blank = (): LineupRow => ({ actId: "", stageTime: "", sharesBackline: false, fee: "" });

  const initial = $derived(
    lineup.map(({ actId, stageTime, sharesBackline, fee }) => ({
      actId,
      stageTime,
      sharesBackline,
      fee: format.number(fee),
    })),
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
              class="font-medium"
            >
              {headliner.name}
            </Link>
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
              class="font-medium"
            >
              {act.name}
            </Link>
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
          {#if act.fee !== null && allowed("band")}
            <span class="text-muted tabular-nums">
              {$content.feeOf({ amount: format.amount(act.fee) })}
            </span>
          {/if}
        </li>
      {/each}
    </ul>
  {/snippet}
  {#snippet form()}
    <ListEditor name="acts" {initial} {blank} addLabel={$content.addAct}>
      {#snippet row(item: LineupRow)}
        <div class="grid gap-2 sm:grid-cols-[1fr_7rem_7rem]">
          <ActPicker
            acts={known}
            label={$content.band.value}
            bind:value={
              () => (item.actId === "" ? null : item.actId), (next) => (item.actId = next ?? "")
            }
            oncreated={(act: Created<ActId>) => created.push(act)}
          />
          <TimeInput bind:value={item.stageTime} aria-label={$content.stageTime} />
          <Input
            inputmode="decimal"
            bind:value={item.fee}
            aria-label={$content.fee}
            placeholder={$content.feeHint}
          />
          <Checkbox
            class="sm:col-span-3"
            label={$content.sharesBacklineWithUs}
            bind:checked={item.sharesBackline}
          />
        </div>
      {/snippet}
    </ListEditor>
    {#if errors.acts}<Message tone="danger">{errors.acts}</Message>{/if}
  {/snippet}
</Section>
