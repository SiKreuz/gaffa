<script lang="ts">
  import { untrack } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Checkbox from "#lib/components/Checkbox.svelte";
  import Field from "#lib/components/Field.svelte";
  import ListEditor from "#lib/components/ListEditor.svelte";
  import Select from "#lib/components/Select.svelte";
  import { parseNumber } from "#lib/format.js";
  import { useFormat } from "#lib/i18n/context.js";
  import { dealTypes, keyOf } from "#lib/labels.js";

  import { dealFields, estimate } from "../deal";
  import type { GigDeal, PresaleLink } from "../deal.types";

  let {
    deal,
    capacity,
    travel,
    people,
    errors,
  }: {
    deal: GigDeal;
    capacity: number | null;
    travel: number | null;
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
      ticketPresale: format.number(deal.ticketPresale),
      ticketDoor: format.number(deal.ticketDoor),
      expectedAttendance: format.number(deal.expectedAttendance),
    })),
  );

  const dealType = $derived(terms.dealType);
  const uses = $derived(dealFields(dealType));

  function selectDealType(value: string | undefined) {
    if (value !== undefined) terms.dealType = keyOf(dealTypes, value);
  }

  const result = $derived(
    estimate(
      {
        dealType,
        fee: parseNumber(terms.fee),
        doorPercent: parseNumber(terms.doorPercent),
        costs: parseNumber(terms.costs),
        rent: parseNumber(terms.rent),
        ticketPresale: parseNumber(terms.ticketPresale),
        ticketDoor: parseNumber(terms.ticketDoor),
        expectedAttendance: parseNumber(terms.expectedAttendance),
      },
      travel,
      people,
    ),
  );

  const feeLabel = $derived.by(() => {
    if (dealType === "versus") return $content.guarantee;
    if (dealType === "donation") return $content.hat;
    return $content.fee;
  });

  type PresaleLinkInput = Omit<PresaleLink, "id">;

  const blank = (): PresaleLinkInput => ({ label: "", url: "" });
</script>

{#snippet money(
  id: string,
  label: string,
  key: Exclude<keyof typeof terms, "dealType">,
  hint?: string,
)}
  <Field {id} {label} error={errors[id]} {hint}>
    <input {id} name={id} class="input" inputmode="decimal" bind:value={terms[key]} />
  </Field>
{/snippet}

<div class="grid gap-6 lg:grid-cols-[1fr_17rem]">
  <div class="flex flex-col gap-4">
    <Field id="dealType" label={$content.deal} hint={$content.descriptions[dealType]}>
      <Select
        id="dealType"
        options={$content.dealType}
        bind:value={() => terms.dealType, selectDealType}
      />
    </Field>
    <div class="grid gap-4 sm:grid-cols-2">
      {#if uses.fee}{@render money("fee", feeLabel, "fee")}{/if}
      {#if uses.percent}{@render money("doorPercent", $content.doorPercent, "doorPercent")}{/if}
      {#if uses.rent}{@render money("rent", $content.rent, "rent")}{/if}
      {#if uses.costs}
        {@render money("costs", $content.costs, "costs", $content.costsHint)}
      {/if}
    </div>
    <div class="grid gap-4 border-t border-border pt-4 sm:grid-cols-3">
      {@render money("ticketPresale", $content.ticketPresale, "ticketPresale")}
      {@render money("ticketDoor", $content.ticketDoor, "ticketDoor")}
      {#if uses.tickets}
        <Field
          id="expectedAttendance"
          label={$content.expectedAttendance}
          error={errors.expectedAttendance}
          hint={capacity ? $content.capacity({ capacity }) : undefined}
        >
          <input
            id="expectedAttendance"
            name="expectedAttendance"
            class="input"
            inputmode="numeric"
            bind:value={terms.expectedAttendance}
          />
        </Field>
      {/if}
    </div>
  </div>

  <aside class="flex flex-col gap-2 self-start rounded-xl bg-accent-soft p-4 text-sm">
    <div class="mb-1 text-xs font-semibold tracking-wide text-accent uppercase">
      {$content.calculation}
    </div>
    {#if result.revenue !== null && uses.tickets}
      <div class="flex justify-between">
        <span class="text-muted">{$content.revenue}</span><span>{format.money(result.revenue)}</span
        >
      </div>
    {/if}
    <div class="flex justify-between">
      <span class="text-muted">{$content.income}</span><span>{format.money(result.income)}</span>
    </div>
    <div class="flex justify-between">
      <span class="text-muted">{$content.travel}</span>
      <span>{result.travel === null ? "–" : `− ${format.money(result.travel)}`}</span>
    </div>
    <div class="mt-1 flex justify-between border-t border-accent/20 pt-2 text-base font-semibold">
      <span>{$content.net}</span>
      <span class={result.net !== null && result.net < 0 ? "text-danger" : ""}
        >{format.money(result.net)}</span
      >
    </div>
    <div class="flex justify-between">
      <span class="text-muted">{$content.perPerson({ people })}</span><span
        >{format.money(result.perPerson)}</span
      >
    </div>
    {#if result.breakEven !== null}
      <div class="mt-2 rounded-lg bg-surface/70 p-2.5 text-xs">
        {$content.breakEven.from}
        <strong>{$content.breakEven.tickets({ count: result.breakEven })}</strong>
        {dealType === "versus" ? $content.breakEven.versus : $content.breakEven.covered}
      </div>
    {/if}
  </aside>
</div>

<div class="flex flex-col gap-2 border-t border-border pt-5">
  <span class="label">{$content.presaleLinks}</span>
  <ListEditor name="presaleLinks" initial={deal.presaleLinks} {blank} addLabel={$content.addLink}>
    {#snippet row(item: PresaleLinkInput)}
      <div class="grid gap-2 sm:grid-cols-[10rem_1fr]">
        <input
          class="input"
          bind:value={item.label}
          placeholder={$content.linkLabelPlaceholder}
          aria-label={$content.linkLabel}
        />
        <input
          class="input"
          type="url"
          bind:value={item.url}
          placeholder="https://…"
          aria-label={$content.url}
          required
        />
      </div>
    {/snippet}
  </ListEditor>
  {#if errors.presaleLinks}<span class="text-sm text-danger">{errors.presaleLinks}</span>{/if}
</div>

<div class="grid gap-4 border-t border-border pt-5 sm:grid-cols-3">
  <Field id="deposit" label={$content.deposit} error={errors.deposit}>
    <input
      id="deposit"
      name="deposit"
      class="input"
      inputmode="decimal"
      value={format.number(deal.deposit)}
    />
  </Field>
  <Field id="invoiceStatus" label={$content.invoice}>
    <Select id="invoiceStatus" options={$content.invoiceStatus} value={deal.invoiceStatus} />
  </Field>
  <div class="flex items-end pb-2.5">
    <Checkbox name="gemaReported" label={$content.gemaReported} checked={deal.gemaReported} />
  </div>
</div>
<Field id="dealNotes" label={$content.notes}>
  <textarea
    id="dealNotes"
    name="dealNotes"
    rows="2"
    class="input"
    placeholder={$content.notesPlaceholder}>{deal.dealNotes}</textarea
  >
</Field>
