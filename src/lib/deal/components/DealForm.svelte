<script lang="ts">
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Label from "@gaffa/ui/Label.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import Select from "@gaffa/ui/Select.svelte";
  import Textarea from "@gaffa/ui/Textarea.svelte";
  import { untrack } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ListEditor from "#lib/components/ListEditor.svelte";
  import { dealTypes, keyOf } from "#lib/enums.js";
  import { parseNumber } from "#lib/format.js";
  import { maxLength } from "#lib/forms.js";
  import { useFormat } from "#lib/i18n/context.js";

  import { dealProfiles, estimate, usedTerms, usesMoneyTerms } from "../deal";
  import { dealInputSchema } from "../deal.schema";
  import type { GigDeal, PresaleLink } from "../deal.types";

  let {
    deal,
    capacity,
    travel,
    support = null,
    people,
    errors,
  }: {
    deal: GigDeal;
    capacity: number | null;
    travel: number | null;
    support?: number | null;
    people: number;
    errors: Record<string, string>;
  } = $props();

  const content = useIntlayer("DealForm");
  const format = useFormat();

  const terms = $state(
    untrack(() => ({
      dealType: deal.dealType,
      fee: format.number(deal.fee),
      doorPercent: format.number(deal.doorPercent),
      costs: format.number(deal.costs),
      rent: format.number(deal.rent),
      deposit: format.number(deal.deposit),
      ticketPresale: format.number(deal.ticketPresale),
      ticketDoor: format.number(deal.ticketDoor),
      expectedAttendance: format.number(deal.expectedAttendance),
    })),
  );

  const dealType = $derived(terms.dealType);
  const profile = $derived(dealProfiles[dealType]);

  function selectDealType(value: string | undefined) {
    if (value !== undefined) {
      terms.dealType = keyOf(dealTypes, value);
    }
  }

  const result = $derived(
    estimate(
      usedTerms({
        dealType,
        fee: parseNumber(terms.fee),
        doorPercent: parseNumber(terms.doorPercent),
        costs: parseNumber(terms.costs),
        rent: parseNumber(terms.rent),
        ticketPresale: parseNumber(terms.ticketPresale),
        ticketDoor: parseNumber(terms.ticketDoor),
        expectedAttendance: parseNumber(terms.expectedAttendance),
      }),
      travel,
      people,
      support,
    ),
  );

  type PresaleLinkInput = Omit<PresaleLink, "id">;

  const blank = (): PresaleLinkInput => ({ label: "", url: "" });
</script>

{#snippet money(
  id: string,
  label: string,
  key: Exclude<keyof typeof terms, "dealType">,
  hint?: string,
)}
  <Field {label} error={errors[id]} {hint}>
    <Input name={id} inputmode="decimal" bind:value={terms[key]} />
  </Field>
{/snippet}

<div class="grid gap-6 lg:grid-cols-[1fr_17rem]">
  <div class="flex flex-col gap-4">
    <Field label={$content.deal} hint={$content.descriptions[dealType]}>
      <Select
        name="dealType"
        options={$content.dealType}
        bind:value={() => terms.dealType, selectDealType}
      />
    </Field>
    {#if usesMoneyTerms(profile)}
      <div class="grid gap-4 sm:grid-cols-2">
        {#if profile.fee}{@render money(
            "fee",
            $content.feeLabel[profile.fee],
            "fee",
            profile.required.includes("fee") ? undefined : $content.optional,
          )}{/if}
        {#if profile.doorPercent}{@render money(
            "doorPercent",
            $content.doorPercent,
            "doorPercent",
          )}{/if}
        {#if profile.rent}{@render money("rent", $content.rent, "rent")}{/if}
        {#if profile.costs}
          {@render money("costs", $content.costsLabel[profile.costs], "costs", $content.costsHint)}
        {/if}
        {#if profile.deposit}
          {@render money("deposit", $content.depositLabel[profile.deposit], "deposit")}
        {/if}
      </div>
    {/if}
    {#if profile.ticketPrices}
      <div class="grid gap-4 border-t border-border pt-4 sm:grid-cols-3">
        {@render money("ticketPresale", $content.ticketPresale, "ticketPresale")}
        {@render money("ticketDoor", $content.ticketDoor, "ticketDoor")}
        {#if profile.expectedAttendance}
          <Field
            label={$content.expectedAttendance}
            error={errors.expectedAttendance}
            hint={capacity ? $content.capacity({ capacity }) : undefined}
          >
            <Input
              name="expectedAttendance"
              inputmode="numeric"
              bind:value={terms.expectedAttendance}
            />
          </Field>
        {/if}
      </div>
    {/if}
  </div>

  <aside class="flex flex-col gap-2 self-start rounded-xl bg-accent-soft p-4 text-sm">
    <div class="mb-1 text-xs font-semibold tracking-wide text-accent uppercase">
      {$content.calculation}
    </div>
    {#if result.revenue !== null}
      <div class="flex justify-between">
        <span class="text-muted">{$content.revenue}</span><span>
          {format.money(result.revenue)}
        </span>
      </div>
    {/if}
    <div class="flex justify-between">
      <span class="text-muted">{$content.income}</span><span>{format.money(result.income)}</span>
    </div>
    <div class="flex justify-between">
      <span class="text-muted">{$content.travel}</span>
      <span>{result.travel === null ? "–" : `− ${format.money(result.travel)}`}</span>
    </div>
    {#if support !== null}
      <div class="flex justify-between">
        <span class="text-muted">{$content.support}</span>
        <span>− {format.money(support)}</span>
      </div>
    {/if}
    <div class="mt-1 flex justify-between border-t border-accent/20 pt-2 text-base font-semibold">
      <span>{$content.net}</span>
      <span class={result.net !== null && result.net < 0 ? "text-danger" : ""}>
        {format.money(result.net)}
      </span>
    </div>
    <div class="flex justify-between">
      <span class="text-muted">{$content.perPerson({ people })}</span><span>
        {format.money(result.perPerson)}
      </span>
    </div>
    {#if result.breakEven !== null}
      <div class="mt-2 rounded-lg bg-surface/70 p-2.5 text-xs">
        {$content.breakEven.from}
        <strong>{$content.breakEven.tickets({ count: result.breakEven.tickets })}</strong>
        {$content.breakEven.covers[result.breakEven.covers]}
      </div>
    {/if}
  </aside>
</div>

{#if profile.presaleLinks}
  <div class="flex flex-col gap-2 border-t border-border pt-5">
    <Label>{$content.presaleLinks}</Label>
    <ListEditor name="presaleLinks" initial={deal.presaleLinks} {blank} addLabel={$content.addLink}>
      {#snippet row(item: PresaleLinkInput)}
        <div class="grid gap-2 sm:grid-cols-[10rem_1fr]">
          <Input
            bind:value={item.label}
            placeholder={$content.linkLabelPlaceholder}
            aria-label={$content.linkLabel}
          />
          <Input
            type="url"
            bind:value={item.url}
            placeholder="https://…"
            aria-label={$content.url}
            required
          />
        </div>
      {/snippet}
    </ListEditor>
    {#if errors.presaleLinks}<Message tone="danger">{errors.presaleLinks}</Message>{/if}
  </div>
{/if}

<Field label={$content.notes} hint={$content.notesHint}>
  <Textarea
    name="dealNotes"
    placeholder={$content.notesPlaceholder}
    value={deal.dealNotes}
    maxlength={maxLength(dealInputSchema.shape.dealNotes)}
  />
</Field>
