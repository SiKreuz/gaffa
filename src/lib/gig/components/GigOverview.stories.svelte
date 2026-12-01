<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildMember, buildTimetableEntry } from "#lib/testing/fixtures.js";

  import GigOverview from "./GigOverview.svelte";

  const nav = getIntlayer("GigSectionNav", "de");
  const page = getIntlayer("OnThisPage", "de");
  const summary = getIntlayer("GigSummaryBar", "de");
  const me = buildMember();

  const { Story } = defineMeta({
    title: "Gig/GigOverview",
    component: GigOverview,
    args: {
      filled: ["timetable"],
      decision: {
        status: "confirmed",
        closure: null,
        members: [me],
        rsvps: [],
        userId: me.id,
        date: "2027-03-14",
        today: "2027-03-01",
      },
      summary: {
        timetable: [buildTimetableEntry({ kind: "getin", start: "16:00", fixed: true })],
        tripKm: 120,
        net: 800,
        perPerson: 200,
        roundTrip: true,
      },
    },
  });
</script>

<Story
  name="RailOnALaptop"
  globals={{ viewport: { value: "laptop" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(summary.timetableKind.getin)).toBeVisible();
    await expect(canvas.getByRole("navigation", { name: page.onThisPage })).toBeVisible();
  }}
>
  {#snippet template(args)}
    <div class="grid grid-cols-[minmax(0,1fr)_17.5rem] gap-8">
      <div></div>
      <GigOverview {...args} />
    </div>
  {/snippet}
</Story>

<Story
  name="FactsLeaveTheRailOnAPhone"
  globals={{ viewport: { value: "mobile2" } }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(summary.timetableKind.getin)).not.toBeVisible();
    await expect(canvas.getByRole("navigation", { name: nav.groupsLabel })).toBeVisible();
  }}
/>
