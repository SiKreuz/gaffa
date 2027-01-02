<script lang="ts">
  import Fact from "@gaffa/ui/Fact.svelte";
  import FactList from "@gaffa/ui/FactList.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import { Banknote, ExternalLink } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Section from "#lib/components/Section.svelte";
  import { useFormat } from "#lib/i18n/context.js";

  import { dealProfiles, estimate, usedDeal } from "../deal";
  import type { GigDeal } from "../deal.types";
  import DealForm from "./DealForm.svelte";

  let {
    deal,
    capacity,
    travel,
    support = null,
    people,
    errors,
    editing = $bindable(false),
  }: {
    deal: GigDeal;
    capacity: number | null;
    travel: number | null;
    support?: number | null;
    people?: number;
    errors: Record<string, string>;
    editing?: boolean;
  } = $props();

  const content = useIntlayer("DealSection");
  const format = useFormat();

  const shown = $derived(usedDeal(deal));
  const profile = $derived(dealProfiles[shown.dealType]);
  const result = $derived(estimate(shown, travel, people ?? 0, support));

  const terms = $derived.by(() => {
    const percent =
      shown.doorPercent === null
        ? ""
        : String($content.percentOfDoor({ percent: format.number(shown.doorPercent) }));
    const costs =
      shown.costs === null ? "" : String($content.afterCosts({ costs: format.money(shown.costs) }));
    switch (shown.dealType) {
      case "fixedFee":
      case "donation": {
        return shown.fee === null ? "" : format.money(shown.fee);
      }
      case "doorDeal": {
        return [percent, costs].filter(Boolean).join(" ");
      }
      case "versus": {
        return [
          String($content.guarantee({ fee: format.money(shown.fee) })),
          percent && String($content.versus({ percent })),
          costs,
        ]
          .filter(Boolean)
          .join(" ");
      }
      case "venueRental": {
        return [
          String($content.rent({ rent: format.money(shown.rent) })),
          shown.costs === null
            ? ""
            : String($content.plusCosts({ costs: format.money(shown.costs) })),
        ]
          .filter(Boolean)
          .join(" ");
      }
      case "unpaid": {
        return "";
      }
    }
  });

  const tickets = $derived(
    [
      shown.ticketPresale === null
        ? ""
        : String($content.presale({ price: format.money(shown.ticketPresale) })),
      shown.ticketDoor === null
        ? ""
        : String($content.door({ price: format.money(shown.ticketDoor) })),
      shown.expectedAttendance === null
        ? ""
        : String($content.expected({ count: shown.expectedAttendance })),
    ].filter(Boolean),
  );
</script>

<Section id="deal" title={$content.title} icon={Banknote} action="?/deal" bind:editing>
  {#snippet summary()}
    <div class="flex flex-col gap-4">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div class="text-sm font-medium">{$content.dealType[shown.dealType]}</div>
          {#if terms}<div class="text-sm text-muted">{terms}</div>{/if}
        </div>
        {#if result.net === null}
          <span class="text-sm text-muted">{$content.feeOpen}</span>
        {:else}
          <div class="text-right">
            <div class={["text-xl font-semibold", result.net < 0 && "text-danger"]}>
              {format.money(result.net)}
            </div>
            <div class="text-xs text-muted">
              {people === undefined
                ? $content.net
                : $content.netPerPerson({ perPerson: format.money(result.perPerson), people })}
            </div>
          </div>
        {/if}
      </div>
      <FactList>
        {#if tickets.length > 0}
          <Fact label={$content.tickets}>{tickets.join(" · ")}</Fact>
        {/if}
        {#if profile.payment !== "none"}
          <Fact label={$content.paymentLabel}>
            {$content.payment[profile.payment][shown.invoiceStatus]}{profile.deposit &&
            shown.deposit
              ? ` · ${$content.deposit[profile.deposit]({ amount: format.money(shown.deposit) })}`
              : ""}
          </Fact>
        {/if}
        {#if shown.presaleLinks.length > 0}
          <Fact label={$content.presaleLinks} wide>
            <span class="flex flex-wrap gap-x-4">
              {#each shown.presaleLinks as link (link.id)}
                <Link
                  href={link.url}
                  external
                  variant="accent"
                  class="inline-flex items-center gap-1"
                >
                  {link.label || new URL(link.url).hostname}<ExternalLink class="size-3" />
                </Link>
              {/each}
            </span>
          </Fact>
        {/if}
        {#if shown.dealNotes}<Fact label={$content.notes} wide>{shown.dealNotes}</Fact>{/if}
      </FactList>
      {#if result.breakEven !== null}
        <p class="rounded-lg bg-accent-soft px-3 py-2 text-xs">
          {$content.breakEven.from}
          <strong>{$content.breakEven.tickets({ count: result.breakEven.tickets })}</strong>
          {$content.breakEven.covers[result.breakEven.covers]}
        </p>
      {/if}
    </div>
  {/snippet}
  {#snippet form()}
    <DealForm {deal} {capacity} {travel} {support} people={people ?? 0} {errors} />
  {/snippet}
</Section>
