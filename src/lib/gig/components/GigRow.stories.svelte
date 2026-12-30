<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { addDays, formatter, todayIso } from "#lib/format.js";
  import { buildGigTasks } from "#lib/testing/checklistFixtures.js";
  import { buildGigSummary } from "#lib/testing/fixtures.js";
  import { fakeId } from "#lib/testing/ids.js";
  import { asRole } from "#lib/testing/roles.js";

  import type { GigSummary } from "../gig.types";
  import GigRow from "./GigRow.svelte";

  const gig = buildGigSummary({ getIn: "16:00", tripKm: 459, net: 1240 });
  const onTour = buildGigSummary({
    tour: { id: fakeId("tour"), name: faker.lorem.words(2) },
  });
  const cancelled = buildGigSummary({ status: "cancelled" });
  const withoutCity = buildGigSummary({ venue: { name: faker.company.name(), city: "" } });
  const overdue = buildGigSummary({ tasks: buildGigTasks({ open: 3, level: "overdue" }) });
  const dueSoon = buildGigSummary({ tasks: buildGigTasks({ open: 1, level: "soon" }) });
  const open = buildGigSummary({ date: faker.date.future().toISOString().slice(0, 10) });
  const answered = buildGigSummary({ myRsvp: "yes" });
  const settled = buildGigSummary({ tasks: buildGigTasks({ open: 0, level: null }) });
  const lastYear = addDays(todayIso(), -faker.number.int({ min: 1, max: 365 }));
  const played = buildGigSummary({ date: lastYear });
  const paid = buildGigSummary({ date: lastYear, settled: true });
  const waiting = buildGigSummary({ status: "pending", answers: { yes: 2, total: 4 } });
  const allIn = buildGigSummary({ status: "pending", answers: { yes: 4, total: 4 } });
  const overdueRequest = buildGigSummary({
    status: "pending",
    date: faker.date.future().toISOString().slice(0, 10),
    answerBy: lastYear,
  });
  const undecided = buildGigSummary({ status: "pending", date: lastYear });
  const nextYear = faker.date
    .future({ years: 1, refDate: faker.date.future() })
    .toISOString()
    .slice(0, 10);
  const openRequest = buildGigSummary({ status: "pending", date: nextYear, answerBy: nextYear });
  const requested = buildGigSummary({
    status: "requested",
    date: nextYear,
    answerBy: null,
    myRsvp: null,
    answers: { yes: 1, total: 4 },
  });

  const de = getIntlayer("GigRow", "de");
  const en = getIntlayer("GigRow", "en");
  const { status } = getIntlayer("StatusChip", "de");
  const enStatus = getIntlayer("StatusChip", "en").status;
  const due = getIntlayer("RequestDue", "de");

  const linkTo = (summary: GigSummary) => (name: string) =>
    name.includes(summary.title) && name.includes(summary.venue?.city ?? "");

  const { Story } = defineMeta({ title: "Gig/GigRow", component: GigRow, args: { gig } });
</script>

<Story
  name="Confirmed"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: linkTo(gig) })).toHaveAttribute(
      "href",
      `/gigs/${gig.id}`,
    );
    await expect(canvas.getAllByText(status[gig.status])).not.toHaveLength(0);
    await expect(canvas.getByText("Get-in 16:00")).toBeInTheDocument();
    await expect(canvas.getByText(gig.venue?.city ?? "")).toBeVisible();
    await expect(canvas.getByText(gig.venue?.name ?? "")).toBeInTheDocument();
    await expect(canvas.getByText(/^1\.240\s€$/)).toBeInTheDocument();
  }}
/>

<Story
  name="OnTour"
  args={{ gig: onTour }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(onTour.venue?.city ?? "")).toBeVisible();
    await expect(canvasElement).not.toHaveTextContent(onTour.tour?.name ?? "");
  }}
/>

<Story
  name="WithoutCity"
  args={{ gig: withoutCity }}
  play={async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: (name) => name.startsWith(withoutCity.title) });
    await expect(link).toBeVisible();
  }}
/>

<Story
  name="PendingWaiting"
  args={{ gig: waiting }}
  play={async ({ canvas }) => {
    await expect(canvas.getAllByText(de.inCount({ yes: 2, total: 4 }))).not.toHaveLength(0);
  }}
/>

<Story
  name="Request open"
  args={{ gig: openRequest }}
  play={async ({ canvas }) => {
    const until = due.until({ date: formatter("de").date(nextYear) });
    await expect(canvas.getAllByText(until)).toHaveLength(2);
  }}
/>

<Story
  name="Request overdue"
  args={{ gig: overdueRequest }}
  play={async ({ canvas }) => {
    await expect(canvas.getAllByText(due.overdue)).toHaveLength(2);
  }}
/>

<Story
  name="Request undecided"
  args={{ gig: undecided }}
  play={async ({ canvas }) => {
    await expect(canvas.getAllByText(due.undecided)).toHaveLength(2);
    await expect(canvas.queryByText(status.played)).not.toBeInTheDocument();
  }}
/>

<Story
  name="PendingAllIn"
  args={{ gig: allIn }}
  play={async ({ canvas }) => {
    await expect(canvas.getAllByText(de.allIn)).not.toHaveLength(0);
  }}
/>

<Story
  name="Played"
  args={{ gig: played }}
  play={async ({ canvas }) => {
    await expect(canvas.getAllByText(status.played)).not.toHaveLength(0);
  }}
/>

<Story
  name="PlayedAndSettled"
  args={{ gig: paid }}
  play={async ({ canvas }) => {
    await expect(canvas.getAllByText(status.settled)).not.toHaveLength(0);
  }}
/>

<Story
  name="Cancelled"
  args={{ gig: cancelled }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(cancelled.venue?.city ?? "").closest("del")).not.toBeNull();
    await expect(canvas.getByText(cancelled.title).closest("del")).not.toBeNull();
  }}
/>

<Story
  name="WithOverdueTasks"
  args={{ gig: overdue }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.overdueTasks({ count: 3 }))).toBeInTheDocument();
    await expect(canvas.queryByText(de.dueSoonTasks({ count: 3 }))).toBeNull();
  }}
/>

<Story
  name="WithTasksDueSoon"
  args={{ gig: dueSoon }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.dueSoonTasks({ count: 1 }))).toBeInTheDocument();
  }}
/>

<Story
  name="WithAllTasksDone"
  args={{ gig: settled }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(/Aufgabe/u)).toBeNull();
  }}
/>

<Story
  name="Viewer"
  args={{ gig: overdue }}
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(de.overdueTasks({ count: 3 }))).toBeNull();
  }}
/>

<Story
  name="AwaitingMyAnswer"
  args={{ gig: open }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("img", { name: de.awaitingAnswer })).toBeVisible();
  }}
/>

<Story
  name="Answered"
  args={{ gig: answered }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("img")).toBeNull();
  }}
/>

<Story
  name="Requested"
  args={{ gig: requested }}
  play={async ({ canvas }) => {
    await expect(canvas.getAllByText(status.requested)).not.toHaveLength(0);
    await expect(canvas.getByRole("img", { name: de.awaitingAnswer })).toBeVisible();
    await expect(canvas.queryByText(de.inCount({ yes: 1, total: 4 }))).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ gig: { ...gig, myRsvp: "yes" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(formatter("en").dateTile(gig.date).weekday)).toBeInTheDocument();
    await expect(canvas.getAllByText(enStatus.confirmed)).not.toHaveLength(0);
    await expect(canvas.getByText(en.distance)).toBeInTheDocument();
    await expect(canvas.getByText(/^€1,240$/)).toBeInTheDocument();
  }}
/>

<Story
  name="TitlesStayAligned"
  asChild
  play={async ({ canvas }) => {
    const left = (summary: GigSummary) =>
      canvas.getByRole("link", { name: linkTo(summary) }).getBoundingClientRect().left;
    await expect(canvas.getByRole("img", { name: de.awaitingAnswer })).toBeVisible();
    await expect(left(cancelled)).toBe(left(open));
  }}
>
  <GigRow gig={open} />
  <GigRow gig={cancelled} />
</Story>

<Story
  name="HighlightsTheSearch"
  args={{
    gig: buildGigSummary({
      title: "Winterwahnsinn",
      venue: { name: "Club Rakete", city: "Leipzig" },
    }),
    needle: "ra",
  }}
  play={async ({ canvasElement }) => {
    const marks = [...canvasElement.querySelectorAll("mark")].map((mark) => mark.textContent);
    await expect(marks).toStrictEqual(["Ra"]);
  }}
/>
