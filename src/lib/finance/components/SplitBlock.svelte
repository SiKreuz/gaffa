<script lang="ts">
  import Avatar from "@gaffa/ui/Avatar.svelte";
  import Button from "@gaffa/ui/Button.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";
  import type { UserId } from "#lib/ids.js";
  import { mayPost } from "#lib/user/access.svelte.js";
  import { initials } from "#lib/user/initials.js";
  import type { Member } from "#lib/user/user.types.js";

  import { engineerPlayed, mixedHere, namedPeople, splitPreview } from "../split";
  import type { PlayedGig, PreviewLine, SplitRule } from "../split";
  import SettleDialog from "./SettleDialog.svelte";

  type Person = Pick<Member, "id" | "name">;

  type LabelledGig = PlayedGig & { label: string };

  let {
    profit,
    rule,
    gigs,
    members,
    people,
    scope = "gig",
  }: {
    profit: number;
    rule: SplitRule;
    gigs: LabelledGig[];
    members: Person[];
    people: Person[];
    scope?: "gig" | "tour";
  } = $props();

  const content = useIntlayer("SplitBlock");
  const format = useFormat();
  const headingId = $props.id();

  let draft = $state<LabelledGig[]>([]);
  let open = $state(false);
  let keep = $state(false);
  let engineerFirst = $state(false);

  const preview = $derived(splitPreview(profit, gigs, rule));
  const draftPreview = $derived(splitPreview(profit, draft, { ...rule, engineerFirst }, keep));
  const paidLines = $derived(draftPreview.lines.filter((line) => !keep || mixedHere(line)));
  const settles = $derived(mayPost("?/settle"));
  const cutLabel = $derived.by(() => {
    const percent = format.number(rule.cutPercent);
    return rule.engineerFirst === true && engineerPlayed(gigs)
      ? $content.bandCutAfterEngineer({ percent }).value
      : $content.bandCut({ percent }).value;
  });
  const named = $derived(namedPeople(people, gigs));
  const nameOf = (id: UserId) => named.find((person) => person.id === id)?.name ?? "";

  function role(line: PreviewLine): string {
    if (line.units > 0 && line.fixed === 0) {
      return automaticRole(line);
    }
    const fixed = $content.fixed({ amount: format.amount(line.fixed) }).value;
    const base = line.units === 0 ? $content.engineer.value : automaticRole(line);
    return `${base} · ${fixed}`;
  }

  function automaticRole(line: PreviewLine): string {
    if (line.mixed === 0) {
      return scope === "tour"
        ? $content.gigsPlayed({ count: line.units, total: gigs.length }).value
        : $content.member.value;
    }
    if (rule.minimum === 0) {
      return $content.engineer.value;
    }
    const minimum = format.amount(rule.minimum);
    const amount = scope === "tour" ? `${line.mixed} × ${minimum}` : minimum;
    return `${$content.engineer.value} · ${$content.minimum({ amount }).value}`;
  }
</script>

{#snippet figure(label: string, amount: number)}
  <div>
    <dt class="text-xs text-muted">{label}</dt>
    <dd class="font-semibold tabular-nums">{format.amount(amount)}</dd>
  </div>
{/snippet}

<section aria-labelledby={headingId} class="flex flex-col gap-3 border-t border-border pt-4">
  <h3 id={headingId} class="text-xs font-semibold tracking-wide text-muted uppercase">
    {$content.title}
  </h3>
  <dl class="flex flex-wrap gap-x-6 gap-y-2 text-sm">
    {@render figure($content.profit.value, preview.profit)}
    {@render figure(cutLabel, preview.cut)}
    {@render figure($content.pool.value, preview.pool)}
  </dl>
  {#if preview.lines.length === 0}
    <p class="text-sm text-muted">{$content.nobody}</p>
  {:else}
    <ul aria-label={$content.shares} class="flex flex-col divide-y divide-border">
      {#each preview.lines as line (line.id)}
        <li class="flex items-center gap-3 py-2 text-sm">
          <Avatar src={null} initials={initials(nameOf(line.id))} size="sm" />
          <span class="flex min-w-0 flex-1 flex-col">
            <span class="font-medium">{nameOf(line.id)}</span>
            <span class="text-xs text-muted">{role(line)}</span>
          </span>
          <span class="font-medium tabular-nums">{format.amount(line.amount)}</span>
        </li>
      {/each}
    </ul>
  {/if}
  {#if preview.shortfall > 0}
    <Message tone="warning" live={false}>
      {$content.shortfall({ amount: format.amount(preview.shortfall) })}
    </Message>
  {/if}
  {#if settles}
    <Button
      variant="primary"
      size="sm"
      class="self-end"
      onclick={() => {
        draft = gigs;
        keep = false;
        engineerFirst = rule.engineerFirst ?? false;
        open = true;
      }}
    >
      {$content.settle}
    </Button>
    <SettleDialog
      bind:open
      bind:keep
      bind:engineerFirst
      {scope}
      gigs={draft}
      {members}
      {people}
      summary={{
        cut: draftPreview.cut,
        amounts: paidLines.map((line) => line.amount),
        shortfall: draftPreview.shortfall,
      }}
      onchange={(next) => (draft = next)}
    />
  {/if}
</section>
