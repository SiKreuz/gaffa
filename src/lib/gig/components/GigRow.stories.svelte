<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { buildGigTasks } from "#lib/testing/checklistFixtures.js";
  import { buildGigSummary } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import GigRow from "./GigRow.svelte";

  const gig = buildGigSummary({ getIn: "16:00", tripKm: 459, net: 1240 });
  const onTour = buildGigSummary({ tour: { id: faker.string.uuid(), name: "Frühjahrstour" } });
  const cancelled = buildGigSummary({ status: "cancelled" });
  const overdue = buildGigSummary({ tasks: buildGigTasks({ open: 3, level: "overdue" }) });
  const settled = buildGigSummary({ tasks: buildGigTasks({ open: 0, level: null }) });

  const { Story } = defineMeta({ title: "Gig/GigRow", component: GigRow, args: { gig } });
</script>

<Story
  name="Confirmed"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: gig.title })).toHaveAttribute(
      "href",
      `/gigs/${gig.id}`,
    );
    await expect(canvas.getAllByText("Bestätigt")).not.toHaveLength(0);
    await expect(canvas.getByText("· Get-in 16:00")).toBeInTheDocument();
    await expect(canvas.getAllByText(`${gig.venue?.name}, ${gig.venue?.city}`)).not.toHaveLength(0);
    await expect(canvas.getByText(/^1\.240\s€$/)).toBeInTheDocument();
  }}
/>

<Story
  name="OnTour"
  args={{ gig: onTour }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(`Frühjahrstour · ${onTour.venue?.city}`)).toBeInTheDocument();
  }}
/>

<Story
  name="Cancelled"
  args={{ gig: cancelled }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(cancelled.title).closest("del")).not.toBeNull();
  }}
/>

<Story
  name="WithOverdueTasks"
  args={{ gig: overdue }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("3 offen")).toBeInTheDocument();
    await expect(canvas.getByText("überfällig")).toBeInTheDocument();
  }}
/>

<Story
  name="WithAllTasksDone"
  args={{ gig: settled }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("erledigt")).toBeInTheDocument();
  }}
/>

<Story
  name="Viewer"
  args={{ gig: overdue }}
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText("3 offen")).toBeNull();
  }}
/>
