<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";
  import { flushSync } from "svelte";

  import { buildBookingTask } from "#lib/testing/bookingFixtures.js";
  import { buildOpenTask } from "#lib/testing/checklistFixtures.js";
  import { buildTodoTask, buildSettleGigTask } from "#lib/testing/financeFixtures.js";
  import { fakeId } from "#lib/testing/ids.js";

  import TaskBoard from "./TaskBoard.svelte";

  const today = "2026-10-28";
  const club = {
    id: fakeId("gig"),
    title: faker.company.name(),
    date: "2026-11-05",
    city: faker.location.city(),
  };
  const fest = {
    id: fakeId("gig"),
    title: faker.company.name(),
    date: "2026-12-12",
    city: null,
  };
  const posters = buildOpenTask({ gig: club, dueDate: "2026-10-26", level: "overdue" });
  const hotel = buildOpenTask({
    gig: club,
    dueDate: "2026-10-31",
    level: "soon",
    kind: "derived",
    check: "accommodation",
    link: { hint: "noAccommodation", section: "accommodation" },
  });
  const invoice = buildOpenTask({
    gig: fest,
    dueDate: "2026-12-13",
    level: "later",
    kind: "linked",
    check: "invoice",
    effect: "invoice",
  });

  const halle = { id: fakeId("gig"), title: "Halle 7", date: "2027-03-14", city: "Leipzig" };
  const followUp = buildBookingTask({
    venue: "Halle 7",
    dueDate: "2026-10-27",
    level: "overdue",
    gig: halle,
  });

  const de = getIntlayer("TaskBoard", "de");
  const en = getIntlayer("TaskBoard", "en");
  const row = getIntlayer("ChecklistRow", "de");
  const toggle = getIntlayer("CollapseToggle", "de");

  const settleClub = buildSettleGigTask(club);
  const todo = buildTodoTask(2);
  const finance = getIntlayer("FinanceTaskRow", "de");

  let remaining = $state([posters]);

  const longGig = {
    id: fakeId("gig"),
    title: faker.lorem.words(12),
    date: "2026-11-14",
    city: faker.location.city(),
  };
  const longTask = buildOpenTask({
    gig: longGig,
    dueDate: "2026-10-20",
    level: "overdue",
    label: faker.lorem.words(14),
  });
  const wide = [posters, hotel, longTask];

  function cellsOf(canvasElement: HTMLElement, gigTitle: string) {
    return [...canvasElement.querySelectorAll("[data-slot=meta-line]")].filter((line) =>
      [club.title, longGig.title, halle.title, gigTitle].some((title) =>
        line.textContent.includes(title),
      ),
    );
  }

  const { Story } = defineMeta({
    title: "Checklist/TaskBoard",
    component: TaskBoard,
    args: { today, grouping: "due", tasks: [posters, hotel, invoice] },
  });
</script>

<Story
  name="ByDue"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: new RegExp(de.overdue, "u") })).toBeVisible();
    await expect(canvas.getByRole("heading", { name: new RegExp(de.soon, "u") })).toBeVisible();
    await expect(canvas.getByText(posters.label)).toBeVisible();
    await expect(canvas.getByRole("link", { name: de.byDue })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(
      canvas.getAllByRole("link", { name: new RegExp(RegExp.escape(club.title), "u") })[0],
    ).toHaveAttribute("href", `/gigs/${club.id}`);
    await expect(
      canvas.getAllByRole("link", { name: new RegExp(RegExp.escape(club.title), "u") })[0],
    ).toBeVisible();
  }}
/>

<Story
  name="Ticked stays listed"
  play={async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: posters.label });

    await userEvent.click(button);

    await expect(canvas.getByRole("button", { name: posters.label })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  }}
/>

<Story
  name="TickingTheLastTask"
  asChild
  beforeEach={() => {
    remaining = [posters];
  }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: posters.label }));
    flushSync(() => {
      remaining = [];
    });

    await expect(canvas.getByRole("button", { name: posters.label })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(canvas.queryByText(de.empty)).toBeNull();
  }}
>
  <TaskBoard tasks={remaining} grouping="due" {today} />
</Story>

<Story
  name="LaterCollapsed"
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByText(invoice.label)).not.toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: toggle.expandTitle({ title: de.later }) }),
    );
    await expect(canvas.getByText(invoice.label)).toBeVisible();
    await expect(canvas.getByText(row.effect.invoice)).toBeVisible();
  }}
/>

<Story
  name="DerivedLink"
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: new RegExp(row.hint.noAccommodation, "u") }),
    ).toHaveAttribute("href", `/gigs/${club.id}#accommodation`);
    await expect(canvas.queryByRole("button", { name: hotel.label })).toBeNull();
  }}
/>

<Story
  name="ByGig"
  args={{ grouping: "gig" }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", {
        name: new RegExp(RegExp.escape(`${club.title} · ${club.city}`), "u"),
      }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("heading", { name: new RegExp(RegExp.escape(fest.title), "u") }),
    ).toBeVisible();
    await expect(canvas.getByText(invoice.label)).toBeVisible();
    await expect(canvas.getByRole("link", { name: de.byGig })).toHaveAttribute(
      "aria-current",
      "page",
    );
  }}
/>

<Story
  name="KeepsScrollAndFocus"
  play={async ({ canvas }) => {
    for (const name of [de.byDue, de.byGig]) {
      await expect(canvas.getByRole("link", { name })).toHaveAttribute(
        "data-sveltekit-reset",
        "false",
      );
    }
  }}
/>

<Story
  name="WithBookingTasks"
  args={{ bookingTasks: [followUp] }}
  play={async ({ canvas }) => {
    const overdue = canvas.getByRole("heading", { name: new RegExp(de.overdue, "u") });
    await expect(overdue).toHaveTextContent("2");
    await expect(canvas.getByRole("link", { name: "Nachfassen bei Halle 7" })).toHaveAttribute(
      "href",
      `/gigs/${halle.id}#request`,
    );
  }}
/>

<Story
  name="BookingTasksByGig"
  args={{ grouping: "gig", bookingTasks: [followUp] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: /Halle 7 · Leipzig/u })).toBeVisible();
    const done = canvas.getByRole("button", { name: /Nachfassen bei Halle 7/u });
    await expect(done.closest("form")).toHaveAttribute("action", "?group=gig&/followedUp");
  }}
/>

<Story
  name="WithFinanceTasks"
  args={{ financeTasks: [settleClub, todo] }}
  play={async ({ canvas }) => {
    const soon = canvas.getByRole("heading", { name: new RegExp(de.soon, "u") });
    await expect(soon).toHaveTextContent("3");
    await expect(canvas.getByRole("link", { name: finance.settleGig })).toHaveAttribute(
      "href",
      `/gigs/${club.id}#settlement`,
    );
    await expect(
      canvas.getByRole("link", { name: String(finance.todo({ count: 2 })) }),
    ).toBeVisible();
  }}
/>

<Story
  name="FinanceTasksByGig"
  args={{ grouping: "gig", financeTasks: [settleClub, todo] }}
  play={async ({ canvas }) => {
    const group = canvas.getByRole("region", { name: de.finances });
    await expect(group).toHaveTextContent(String(finance.todo({ count: 2 })));
    await expect(group).not.toHaveTextContent(finance.settleGig);
  }}
/>

<Story
  name="OnlyBookingTasks"
  args={{ tasks: [], bookingTasks: [followUp] }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(de.empty)).toBeNull();
    await expect(canvas.getByRole("link", { name: "Nachfassen bei Halle 7" })).toBeVisible();
  }}
/>

<Story
  name="Empty"
  args={{ tasks: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.empty)).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: new RegExp(en.overdue, "u") })).toBeVisible();
    await expect(canvas.getByRole("link", { name: en.byGig })).toBeVisible();
  }}
/>

<Story
  name="ColumnsOnADesktop"
  args={{ tasks: wide, bookingTasks: [followUp] }}
  globals={{ viewport: { value: "laptop" } }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(longTask.label)).toBeVisible();
    const overdueCard = canvas
      .getByRole("heading", { name: new RegExp(de.overdue, "u") })
      .closest("section");
    const gigCells = cellsOf(canvasElement, halle.title).filter((cell) =>
      overdueCard?.contains(cell),
    );
    await expect(gigCells.length).toBeGreaterThan(2);
    const lefts = gigCells.map((cell) => Math.round(cell.getBoundingClientRect().left));
    await expect(new Set(lefts).size).toBe(1);
    for (const cell of gigCells) {
      await expect(cell.getBoundingClientRect().height).toBeLessThan(30);
    }
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>

<Story
  name="OnAPhone"
  args={{ tasks: wide, bookingTasks: [followUp] }}
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(longTask.label)).toBeVisible();
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>
