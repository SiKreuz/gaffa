<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { buildTimetableEntry } from "#lib/testing/fixtures.js";

  import GigSummaryBar from "./GigSummaryBar.svelte";

  const timetable = [
    buildTimetableEntry({ kind: "departure", start: "13:00", fixed: false }),
    buildTimetableEntry({ kind: "getin", start: "16:00", fixed: true }),
    buildTimetableEntry({ kind: "show", start: "21:00", end: "22:30", fixed: false }),
  ];

  const { Story } = defineMeta({
    title: "Gig/GigSummaryBar",
    component: GigSummaryBar,
    args: { timetable, tripKm: 459, net: 1240, perPerson: 310, roundTrip: true },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByText("13:00")).toBeVisible();
    await expect(canvas.getByText("16:00")).toBeVisible();
    await expect(canvas.getByText("fest vereinbart")).toBeVisible();
    await expect(canvas.getByText("bis 22:30")).toBeVisible();
    await expect(canvas.getByText("459 km")).toBeVisible();
    await expect(canvas.getByText("hin & zurück")).toBeVisible();
    await expect(canvas.getByText(/^1\.240\s€$/)).toBeInTheDocument();
    await expect(canvas.getByText(/^310\s€ pro Person$/)).toBeInTheDocument();
  }}
/>

<Story
  name="Empty"
  args={{ timetable: [], tripKm: null, net: null, perPerson: null, roundTrip: false }}
  play={async ({ canvas }) => {
    await expect(canvas.getAllByText("–")).toHaveLength(5);
  }}
/>
