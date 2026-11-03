<script lang="ts">
  import Fact from "@gigorga/ui/Fact.svelte";
  import FactList from "@gigorga/ui/FactList.svelte";
  import Link from "@gigorga/ui/Link.svelte";
  import { Banknote, ExternalLink } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import Section from "#lib/components/Section.svelte";
  import { useFormat } from "#lib/i18n/context.js";

  import { estimate } from "../deal";
  import type { GigDeal } from "../deal.types";
  import DealForm from "./DealForm.svelte";

  let {
    deal,
    capacity,
    travel,
    people,
    errors,
    editing = $bindable(false),
  }: {
    deal: GigDeal;
    capacity: number | null;
    travel: number | null;
    people: number;
    errors: Record<string, string>;
    editing?: boolean;
  } = $props();

  const content = useIntlayer("DealSection");
  const format = useFormat();

  const result = $derived(estimate(deal, travel, people));

  const terms = $derived.by(() => {
    const percent =
      deal.doorPercent === null
        ? ""
        : String($content.percentOfDoor({ percent: format.number(deal.doorPercent) }));
    const costs =
      deal.costs === null ? "" : String($content.afterCosts({ costs: format.money(deal.costs) }));
    switch (deal.dealType) {
      case "fixedFee":
      case "donation": {
        return deal.fee === null ? "" : format.money(deal.fee);
      }
      case "doorDeal": {
        return [percent, costs].filter(Boolean).join(" ");
      }
      case "versus": {
        return [
          String($content.guarantee({ fee: format.money(deal.fee) })),
          percent && String($content.versus({ percent })),
          costs,
        ]
          .filter(Boolean)
          .join(" ");
      }
      case "venueRental": {
        return [
          String($content.rent({ rent: format.money(deal.rent) })),
          deal.costs === null
            ? ""
            : String($content.plusCosts({ costs: format.money(deal.costs) })),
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
      deal.ticketPresale === null
        ? ""
        : String($content.presale({ price: format.money(deal.ticketPresale) })),
      deal.ticketDoor === null
        ? ""
        : String($content.door({ price: format.money(deal.ticketDoor) })),
      deal.expectedAttendance === null
        ? ""
        : String($content.expected({ count: deal.expectedAttendance })),
    ].filter(Boolean),
  );
</script>

<Section id="deal" title={$content.title} icon={Banknote} action="?/deal" bind:editing>
  {#snippet summary()}
    <div class="flex flex-col gap-4">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div class="text-sm font-medium">{$content.dealType[deal.dealType]}</div>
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
              {$content.netPerPerson({ perPerson: format.money(result.perPerson), people })}
            </div>
          </div>
        {/if}
      </div>
      <FactList>
        {#if tickets.length > 0}
          <Fact label={$content.tickets}>{tickets.join(" · ")}</Fact>
        {/if}
        <Fact label={$content.invoice}
          >{$content.invoiceStatus[deal.invoiceStatus]}{deal.deposit
            ? ` · ${$content.deposit({ amount: format.money(deal.deposit) })}`
            : ""}</Fact
        >
        <Fact label={$content.gema}
          >{deal.gemaReported ? $content.gemaReported : $content.gemaOpen}</Fact
        >
        {#if deal.presaleLinks.length > 0}
          <Fact label={$content.presaleLinks} wide>
            <span class="flex flex-wrap gap-x-4">
              {#each deal.presaleLinks as link (link.id)}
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
        {#if deal.dealNotes}<Fact label={$content.notes} wide>{deal.dealNotes}</Fact>{/if}
      </FactList>
      {#if result.breakEven !== null}
        <p class="rounded-lg bg-accent-soft px-3 py-2 text-xs">
          {$content.breakEven.from}
          <strong>{$content.breakEven.tickets({ count: result.breakEven })}</strong>
          {deal.dealType === "versus" ? $content.breakEven.versus : $content.breakEven.covered}
        </p>
      {/if}
    </div>
  {/snippet}
  {#snippet form()}
    <DealForm {deal} {capacity} {travel} {people} {errors} />
  {/snippet}
</Section>
