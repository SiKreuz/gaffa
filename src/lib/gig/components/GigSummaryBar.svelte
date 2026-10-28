<script lang="ts">
  import { formatMoney, formatNumber } from "#lib/format.js";

  import type { TimetableEntry } from "../gig.types";

  let {
    timetable,
    tripKm,
    net,
    perPerson,
    roundTrip,
  }: {
    timetable: TimetableEntry[];
    tripKm: number | null;
    net: number | null;
    perPerson: number | null;
    roundTrip: boolean;
  } = $props();

  const entry = (kind: TimetableEntry["kind"]) =>
    timetable.find((row) => row.kind === kind && row.start !== "");

  const cells = $derived.by(() => {
    const departure = entry("departure");
    const getIn = entry("getin");
    const show = entry("show");
    return [
      { label: "Abfahrt", value: departure?.start, note: "", fixed: departure?.fixed },
      {
        label: "Get-in",
        value: getIn?.start,
        note: getIn?.fixed ? "fest vereinbart" : "",
        fixed: getIn?.fixed,
      },
      {
        label: "Show",
        value: show?.start,
        note: show?.end ? `bis ${show.end}` : "",
        fixed: show?.fixed,
      },
      {
        label: "Strecke",
        value: tripKm === null ? undefined : `${formatNumber(Math.round(tripKm))} km`,
        note: tripKm !== null && roundTrip ? "hin & zurück" : "",
        fixed: false,
      },
      {
        label: "Netto",
        value: net === null ? undefined : formatMoney(net),
        note: perPerson === null ? "" : `${formatMoney(perPerson)} pro Person`,
        fixed: false,
      },
    ];
  });
</script>

<dl
  class="grid grid-cols-2 gap-2 sm:grid-cols-5 sm:gap-0 sm:divide-x sm:divide-border sm:overflow-hidden sm:rounded-xl sm:border sm:border-border sm:bg-surface"
>
  {#each cells as cell (cell.label)}
    <div
      class={[
        "flex flex-col gap-0.5 rounded-xl border border-border bg-surface px-4 py-3 sm:rounded-none sm:border-0",
        cell.label === "Netto" && "col-span-2 sm:col-span-1",
      ]}
    >
      <dt class="text-xs font-medium text-muted">{cell.label}</dt>
      <dd class={["text-2xl font-bold tabular-nums", cell.fixed && "text-accent"]}>
        {cell.value ?? "–"}
      </dd>
      {#if cell.note}<dd class="text-xs text-muted">{cell.note}</dd>{/if}
    </div>
  {/each}
</dl>
