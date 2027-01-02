<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import Checkbox from "@gaffa/ui/Checkbox.svelte";
  import Dialog from "@gaffa/ui/Dialog.svelte";
  import Label from "@gaffa/ui/Label.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import Switch from "@gaffa/ui/Switch.svelte";
  import { useIntlayer } from "svelte-intlayer";

  import SaveFailed from "#lib/components/SaveFailed.svelte";
  import { enhance } from "#lib/enhance.js";
  import type { SaveFailure } from "#lib/enhance.js";
  import { failureMessage } from "#lib/forms.js";
  import { useFormat } from "#lib/i18n/context.js";
  import type { UserId } from "#lib/ids.js";
  import type { Member } from "#lib/user/user.types.js";

  import { candidates, engineerPlayed, equalShare, namedPeople, togglePlayer } from "../split";
  import type { PlayedGig } from "../split";

  type Person = Pick<Member, "id" | "name">;

  type LabelledGig = PlayedGig & { label: string };

  let {
    open = $bindable(false),
    keep = $bindable(false),
    engineerFirst = $bindable(false),
    scope,
    gigs,
    members,
    people,
    summary,
    onchange,
  }: {
    open?: boolean;
    keep?: boolean;
    engineerFirst?: boolean;
    scope: "gig" | "tour";
    gigs: LabelledGig[];
    members: Person[];
    people: Person[];
    summary: { cut: number; amounts: number[]; shortfall: number };
    onchange: (gigs: LabelledGig[]) => void;
  } = $props();

  const content = useIntlayer("SettleDialog");
  const format = useFormat();
  const uid = $props.id();
  const keepHintId = `${uid}-keep`;
  const orderHintId = `${uid}-order`;
  const withEngineer = $derived(engineerPlayed(gigs));

  let pending = $state(false);
  let error = $state<string | null>(null);
  let failure = $state<SaveFailure | null>(null);

  const memberIds = $derived(members.map((member) => member.id));
  const named = $derived(namedPeople(people, gigs));
  const nameOf = (id: UserId) => named.find((person) => person.id === id)?.name ?? "";
  const posted = $derived(
    JSON.stringify(gigs.map((gig) => ({ gigId: gig.id, userIds: gig.played }))),
  );
  const each = $derived(equalShare(summary.amounts));
  const count = $derived(summary.amounts.length);
  const cut = $derived(format.amount(summary.cut));
  const engineer = $derived(format.amount(summary.amounts.reduce((sum, a) => sum + a, 0)));
  const summaryLine = $derived.by(() => {
    if (keep) {
      return count === 0 ? $content.keptAll({ cut }) : $content.kept({ engineer, cut });
    }
    return each === null
      ? $content.shares({ count, cut })
      : $content.equalShares({ count, amount: format.amount(each), cut });
  });

  function setOpen(value: boolean) {
    open = value;
    if (!value) {
      failure = null;
    }
  }
</script>

<Dialog
  bind:open={() => open, setOpen}
  title={scope === "tour" ? $content.titleTour.value : $content.titleGig.value}
  size="md"
>
  <form
    method="POST"
    action="?/settle"
    class="flex flex-col gap-5"
    {@attach enhance(
      () => {
        pending = true;
        return async ({ result, update }) => {
          await update({ reset: false });
          pending = false;
          error = result.type === "failure" ? failureMessage(result.data) : null;
          if (result.type === "success") {
            open = false;
          }
        };
      },
      { onfailure: (next) => (failure = next) },
    )}
  >
    <input type="hidden" name="played" value={posted} />
    {#if error}
      <Message tone="danger">{error}</Message>
    {/if}
    {#if scope === "tour"}
      <p class="text-sm font-medium">{$content.whoPlayed}</p>
    {/if}
    {#each gigs as gig (gig.id)}
      <fieldset class="flex flex-col gap-2">
        <Label as="legend" class="mb-1">{scope === "tour" ? gig.label : $content.whoPlayed}</Label>
        {#each candidates(gig, memberIds) as id (id)}
          <Checkbox
            label={gig.engineers.some((engineer) => engineer.id === id)
              ? $content.engineerName({ name: nameOf(id) }).value
              : nameOf(id)}
            checked={gig.played.includes(id)}
            onchange={(event: Event & { currentTarget: HTMLInputElement }) =>
              onchange(
                togglePlayer(
                  gigs,
                  { gigId: gig.id, userId: id, on: event.currentTarget.checked },
                  memberIds,
                ),
              )}
          />
        {/each}
      </fieldset>
    {/each}
    <div class="flex flex-col gap-1">
      <Switch
        name="keep"
        label={$content.keep.value}
        bind:checked={keep}
        aria-describedby={keepHintId}
      />
      <p id={keepHintId} class="text-xs text-muted">{$content.keepHint}</p>
    </div>
    {#if withEngineer}
      <div class="flex flex-col gap-1">
        <Switch
          name="engineerFirst"
          label={$content.engineerFirst.value}
          bind:checked={engineerFirst}
          aria-describedby={orderHintId}
        />
        <p id={orderHintId} class="text-xs text-muted">{$content.engineerFirstHint}</p>
      </div>
    {/if}
    <p class="text-sm tabular-nums">{summaryLine}</p>
    {#if summary.shortfall > 0}
      <Message tone="warning" live={false}>
        {$content.shortfall({ amount: format.amount(summary.shortfall) })}
      </Message>
    {/if}
    <p class="text-sm text-muted">{$content.lockHint}</p>
    <SaveFailed {failure} />
    <div class="flex justify-end gap-2">
      <Button onclick={() => setOpen(false)}>{$content.cancel}</Button>
      <Button type="submit" variant="primary" loading={pending}>{$content.settle}</Button>
    </div>
  </form>
</Dialog>
