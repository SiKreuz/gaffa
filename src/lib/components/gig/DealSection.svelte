<script lang="ts">
  import { Banknote, ExternalLink } from "@lucide/svelte";

  import Fact from "#lib/components/Fact.svelte";
  import OutboundLink from "#lib/components/OutboundLink.svelte";
  import Section from "#lib/components/Section.svelte";
  import { estimate } from "#lib/deal.js";
  import { formatMoney, formatNumber } from "#lib/format.js";
  import type { GigDeal } from "#lib/gig/gig.types.js";
  import { dealTypes, invoiceStatuses } from "#lib/labels.js";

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

  const result = $derived(estimate(deal, travel, people));

  const terms = $derived.by(() => {
    const percent = deal.doorPercent === null ? "" : `${formatNumber(deal.doorPercent)} % der Tür`;
    const costs = deal.costs === null ? "" : `nach ${formatMoney(deal.costs)} Kosten`;
    switch (deal.dealType) {
      case "festgage":
      case "hut": {
        return deal.fee === null ? "" : formatMoney(deal.fee);
      }
      case "tuerdeal": {
        return [percent, costs].filter(Boolean).join(" ");
      }
      case "versus": {
        return [`${formatMoney(deal.fee)} Garantie`, percent && `vs. ${percent}`, costs]
          .filter(Boolean)
          .join(" ");
      }
      case "saalmiete": {
        return [
          `${formatMoney(deal.rent)} Miete`,
          deal.costs === null ? "" : `+ ${formatMoney(deal.costs)} Kosten`,
        ]
          .filter(Boolean)
          .join(" ");
      }
      case "unbezahlt": {
        return "";
      }
    }
  });

  const tickets = $derived(
    [
      deal.ticketPresale === null ? "" : `VVK ${formatMoney(deal.ticketPresale)}`,
      deal.ticketDoor === null ? "" : `AK ${formatMoney(deal.ticketDoor)}`,
      deal.expectedAttendance === null ? "" : `${deal.expectedAttendance} erwartet`,
    ].filter(Boolean),
  );
</script>

<Section id="deal" title="Deal & Tickets" icon={Banknote} action="?/deal" bind:editing>
  {#snippet summary()}
    <div class="flex flex-col gap-4">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div class="text-sm font-medium">{dealTypes[deal.dealType]}</div>
          {#if terms}<div class="text-sm text-muted">{terms}</div>{/if}
        </div>
        {#if result.net === null}
          <span class="text-sm text-muted">Gage noch offen</span>
        {:else}
          <div class="text-right">
            <div class={["text-xl font-semibold", result.net < 0 && "text-danger"]}>
              {formatMoney(result.net)}
            </div>
            <div class="text-xs text-muted">
              netto · {formatMoney(result.perPerson)} p. P. ({people})
            </div>
          </div>
        {/if}
      </div>
      <dl class="grid gap-x-6 gap-y-3 sm:grid-cols-3">
        {#if tickets.length > 0}
          <Fact label="Tickets">{tickets.join(" · ")}</Fact>
        {/if}
        <Fact label="Rechnung"
          >{invoiceStatuses[deal.invoiceStatus]}{deal.deposit
            ? ` · ${formatMoney(deal.deposit)} Anzahlung`
            : ""}</Fact
        >
        <Fact label="GEMA">{deal.gemaReported ? "gemeldet" : "offen"}</Fact>
        {#if deal.presaleLinks.length > 0}
          <Fact label="Vorverkauf" wide>
            <span class="flex flex-wrap gap-x-4">
              {#each deal.presaleLinks as link (link.id)}
                <OutboundLink
                  href={link.url}
                  class="inline-flex items-center gap-1 text-accent hover:underline"
                >
                  {link.label || new URL(link.url).hostname}<ExternalLink class="size-3" />
                </OutboundLink>
              {/each}
            </span>
          </Fact>
        {/if}
        {#if deal.dealNotes}<Fact label="Notizen" wide>{deal.dealNotes}</Fact>{/if}
      </dl>
      {#if result.breakEven !== null}
        <p class="rounded-lg bg-accent-soft px-3 py-2 text-xs">
          {#if deal.dealType === "versus"}
            Ab <strong>{result.breakEven} Tickets</strong> liegt der Prozentanteil über der Garantie.
          {:else}
            Ab <strong>{result.breakEven} Tickets</strong> sind Kosten und Fahrt gedeckt.
          {/if}
        </p>
      {/if}
    </div>
  {/snippet}
  {#snippet form()}
    <DealForm {deal} {capacity} {travel} {people} {errors} />
  {/snippet}
</Section>
