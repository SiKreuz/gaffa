<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";

  import type { TimetableEntry } from "../gig.types";

  let {
    timetable,
    tripKm,
    net,
    perPerson,
    roundTrip,
    rail = false,
  }: {
    timetable: TimetableEntry[];
    tripKm: number | null;
    net: number | null;
    perPerson: number | null;
    roundTrip: boolean;
    rail?: boolean;
  } = $props();

  const content = useIntlayer("GigSummaryBar");
  const format = useFormat();

  const entry = (kind: TimetableEntry["kind"]) =>
    timetable.find((row) => row.kind === kind && row.start !== "");

  const cells = $derived.by(() => {
    const departure = entry("departure");
    const getIn = entry("getin");
    const show = entry("show");
    return [
      {
        id: "departure",
        label: $content.timetableKind.departure,
        value: departure?.start,
        note: "",
        fixed: departure?.fixed,
      },
      {
        id: "getin",
        label: $content.timetableKind.getin,
        value: getIn?.start,
        note: getIn?.fixed ? $content.agreed : "",
        fixed: getIn?.fixed,
      },
      {
        id: "show",
        label: $content.timetableKind.show,
        value: show?.start,
        note: show?.end ? $content.until({ time: show.end }) : "",
        fixed: show?.fixed,
      },
      {
        id: "distance",
        label: $content.distance,
        value: tripKm === null ? undefined : `${format.number(Math.round(tripKm))} km`,
        note: tripKm !== null && roundTrip ? $content.roundTrip : "",
        fixed: false,
      },
      {
        id: "net",
        label: $content.net,
        value: net === null ? undefined : format.money(net),
        note: perPerson === null ? "" : $content.perPerson({ amount: format.money(perPerson) }),
        fixed: false,
      },
    ];
  });

  const planned = $derived(cells.some((cell) => cell.value !== undefined));
</script>

{#if planned}
  <dl
    class={rail
      ? "grid grid-cols-2 gap-x-3 gap-y-3"
      : "grid grid-cols-3 overflow-hidden rounded-xl border border-border bg-surface sm:grid-cols-5 sm:divide-x sm:divide-border"}
  >
    {#each cells as cell, index (cell.id)}
      <div
        class={[
          "flex min-w-0 flex-col gap-0.5",
          !rail && "px-3 py-2.5 sm:px-4 sm:py-3",
          !rail && index >= 3 && "border-t border-border sm:border-t-0",
          cell.id === "net" && "col-span-2 sm:col-span-1",
          rail && cell.id === "net" && "sm:col-span-2",
        ]}
      >
        <dt class="text-xs font-medium text-muted">{cell.label}</dt>
        <dd
          class={[
            "font-bold tabular-nums",
            rail ? "text-base" : "text-xl sm:text-2xl",
            cell.fixed && "text-accent",
          ]}
        >
          {cell.value ?? "–"}
        </dd>
        {#if cell.note}<dd class="text-xs text-muted">{cell.note}</dd>{/if}
      </div>
    {/each}
  </dl>
{/if}
