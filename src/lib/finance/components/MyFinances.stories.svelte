<script module lang="ts">
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import { todayIso } from "#lib/format.js";
  import {
    buildGigChoice,
    buildPerson,
    buildReceipt,
    buildOwnEntry,
    buildTour,
    onBand,
    onGig,
    onTour,
  } from "#lib/testing/financeFixtures.js";
  import { atPath } from "#lib/testing/roles.js";

  import { gigPlace } from "../finance";
  import MyFinances from "./MyFinances.svelte";

  const de = getIntlayer("MyFinances", "de");
  const en = getIntlayer("MyFinances", "en");
  const { validation } = getIntlayer("messages", "de");
  const deForm = getIntlayer("EntryForm", "de");
  const deMeta = getIntlayer("EntryMeta", "de");
  const dePicker = getIntlayer("EntryScopePicker", "de");
  const deViews = getIntlayer("FinanceViews", "de");
  const deList = getIntlayer("EntryList", "de");

  const me = buildPerson();
  const mara = buildPerson({ name: "Mara" });
  const kabelsalat = buildGigChoice({
    date: todayIso(),
    venue: { name: "Club Kabelsalat", city: "Leipzig" },
  });
  const earlier = buildGigChoice({ date: "2020-05-01" });
  const gigs = [buildGigChoice({ date: "2099-05-01" }), kabelsalat, earlier];
  const herbst = buildTour({ name: "Herbsttour 2026" });
  const tours = [herbst, buildTour()];

  const entries = [
    buildOwnEntry({
      direction: "expense",
      category: "travel",
      amount: 96.4,
      note: "Diesel Bus",
      heldBy: me,
      createdById: me.id,
      receipt: buildReceipt(),
      scope: onGig(kabelsalat),
    }),
    buildOwnEntry({
      direction: "expense",
      category: "travel",
      amount: 270,
      note: "Mietbus",
      heldBy: me,
      createdById: me.id,
      scope: onTour(herbst),
    }),
    buildOwnEntry({
      direction: "expense",
      category: "gear",
      amount: 64.9,
      date: "2026-09-20",
      note: "Saiten und Felle",
      heldBy: me,
      createdById: me.id,
      scope: onBand,
    }),
  ];

  const sheetOf = (canvas: HTMLElement, name: string) =>
    within(within(canvas).getByRole("dialog", { name }));

  const { Story } = defineMeta({
    title: "Finance/MyFinances",
    component: MyFinances,
    parameters: atPath("/finances", "viewer"),
    globals: { viewport: { value: "mobile2" } },
    args: {
      entries,
      view: "mine",
      gigs,
      suggested: { kind: "gig", gigId: kabelsalat.id },
      tours,
      people: [me, mara],
      userId: me.id,
      form: null,
    },
  });
</script>

<Story
  name="MyEntries"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: de.title, level: 1 })).toBeVisible();
    const list = canvas.getByRole("list", { name: de.mine });
    await expect(within(list).getAllByRole("listitem")).toHaveLength(3);
    await expect(within(list).getAllByText(deMeta.states.open)).toHaveLength(3);
    await expect(
      within(list).getByRole("link", { name: "Club Kabelsalat, Leipzig" }),
    ).toBeVisible();
    await expect(within(list).getByRole("link", { name: "Herbsttour 2026" })).toBeVisible();
    const views = canvas.getByRole("navigation", { name: deViews.views });
    await expect(within(views).getByRole("link", { name: deViews.mineShort })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("button", { name: de.addExpense })).toBeVisible();
  }}
/>

<Story
  name="Empty"
  args={{ entries: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.noEntries)).toBeVisible();
    await expect(canvas.queryByRole("list", { name: de.mine })).toBeNull();
  }}
/>

<Story
  name="AddsAnExpenseToTheSuggestedGig"
  parameters={atPath("/finances?view=mine", "viewer")}
  play={async ({ canvasElement, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.addExpense }));
    const sheet = sheetOf(canvasElement, de.addExpense);
    const form = sheet.getByRole("button", { name: deForm.submit }).closest("form");
    await expect(form).toHaveAttribute("action", "?view=mine&/addEntry");
    await expect(form).toHaveAttribute("enctype", "multipart/form-data");
    await expect(sheet.getByRole("button", { name: dePicker.scopes.gig })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(form).toHaveFormValues({ scope: "gig", gigId: kabelsalat.id, heldById: me.id });
    await userEvent.click(sheet.getByRole("button", { name: dePicker.gig }));
    await userEvent.click(
      canvas.getByRole("option", { name: (name) => name.startsWith(gigPlace(earlier)) }),
    );
    await expect(form).toHaveFormValues({ gigId: earlier.id });
    await expect(sheet.getByRole("radio", { name: deForm.paidMyself })).toBeChecked();
  }}
/>

<Story
  name="SubmitsAReceiptOnATour"
  play={async ({ canvasElement, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.addExpense }));
    const sheet = sheetOf(canvasElement, de.addExpense);
    await userEvent.click(sheet.getByRole("button", { name: dePicker.scopes.tour }));
    await expect(sheet.queryByRole("button", { name: dePicker.gig })).toBeNull();
    await userEvent.click(sheet.getByRole("button", { name: dePicker.tour }));
    await userEvent.click(canvas.getByRole("option", { name: "Herbsttour 2026" }));
    const form = sheet.getByRole("button", { name: deForm.submit }).closest("form");
    await expect(form).toHaveFormValues({ scope: "tour", tourId: herbst.id });
  }}
/>

<Story
  name="SubmitsAReceiptForTheBand"
  play={async ({ canvasElement, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.addExpense }));
    const sheet = sheetOf(canvasElement, de.addExpense);
    await userEvent.click(sheet.getByRole("button", { name: dePicker.scopes.band }));
    await expect(sheet.queryByRole("button", { name: dePicker.gig })).toBeNull();
    await expect(sheet.queryByRole("button", { name: dePicker.tour })).toBeNull();
    const form = sheet.getByRole("button", { name: deForm.submit }).closest("form");
    await expect(form).toHaveFormValues({ scope: "band" });
  }}
/>

<Story
  name="AsksForTheGig"
  args={{
    form: { section: "settlement", errors: { gigId: validation.gigRequired }, values: {} },
  }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.addExpense }));
    await expect(canvas.getByText(validation.gigRequired)).toBeVisible();
  }}
/>

<Story
  name="SoundEngineer"
  parameters={atPath("/finances", "crew")}
  play={async ({ canvasElement, canvas, userEvent }) => {
    const views = canvas.getByRole("navigation", { name: deViews.views });
    await expect(within(views).getAllByRole("link")).toHaveLength(2);
    await userEvent.click(canvas.getByRole("button", { name: de.addExpense }));
    const sheet = sheetOf(canvasElement, de.addExpense);
    await expect(sheet.queryByRole("group", { name: deForm.whoPaid })).toBeNull();
    await expect(sheet.getByRole("button", { name: dePicker.scopes.tour })).toBeVisible();
    await expect(sheet.queryByRole("button", { name: dePicker.scopes.band })).toBeNull();
    const form = sheet.getByRole("button", { name: deForm.submit }).closest("form");
    await expect(form).toHaveFormValues({ heldById: me.id, direction: "expense" });
  }}
/>

<Story
  name="FinanceAddsAnEntry"
  parameters={atPath("/finances", "finance")}
  play={async ({ canvasElement, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.addEntry }));
    const sheet = sheetOf(canvasElement, de.addEntry);
    await expect(sheet.getByRole("heading", { name: deForm.newTitle })).toBeVisible();
    await expect(sheet.getByRole("combobox", { name: deForm.whoPaid })).toHaveValue("");
  }}
/>

<Story
  name="FinanceKeepsTheFiltersWhenAdding"
  args={{ view: "todo" }}
  parameters={atPath(`/finances?view=todo&person=${mara.id}&kind=entries&done=1`, "finance")}
  play={async ({ canvasElement, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.addEntry }));
    const sheet = sheetOf(canvasElement, de.addEntry);
    const form = sheet.getByRole("heading", { name: deForm.newTitle }).closest("form");
    await expect(form).toHaveAttribute(
      "action",
      `?view=todo&person=${mara.id}&kind=entries&done=1&/addEntry`,
    );
  }}
/>

<Story
  name="FinanceStaysOnTheViewAfterEditing"
  parameters={atPath("/finances?view=mine", "finance")}
  play={async ({ canvasElement, canvas, userEvent }) => {
    const [edit] = canvas.getAllByRole("button", {
      name: new RegExp(`^${deList.categories.travel} `, "u"),
    });
    if (!edit) {
      throw new Error("no entry to edit");
    }
    await userEvent.click(edit);
    const sheet = sheetOf(canvasElement, de.editEntry);
    const form = sheet.getByRole("heading", { name: deForm.editTitle }).closest("form");
    await expect(form).toHaveAttribute("action", "?view=mine&/updateEntry");
    await expect(sheet.getByRole("button", { name: deForm.delete })).toBeVisible();
  }}
/>

<Story
  name="SettlementsView"
  args={{ view: "settlements" }}
  play={async ({ canvas }) => {
    const views = canvas.getByRole("navigation", { name: deViews.views });
    await expect(within(views).getByRole("link", { name: deViews.settlements })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.queryByRole("heading", { name: de.mine })).toBeNull();
  }}
/>

<Story
  name="TodoView"
  args={{ view: "todo", todoOpen: 1 }}
  parameters={atPath("/finances", "finance")}
  play={async ({ canvas }) => {
    const views = canvas.getByRole("navigation", { name: deViews.views });
    await expect(within(views).getByRole("link", { name: `${deViews.todo} 1` })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.queryByRole("list", { name: de.mine })).toBeNull();
  }}
/>

<Story
  name="TellsFinanceInTheBooksWasUnticked"
  args={{ form: { bookedCleared: true } }}
  parameters={atPath("/finances", "finance")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent(de.bookedCleared);
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.title, level: 1 })).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.addExpense })).toBeVisible();
  }}
/>

<Story
  name="CrewReplacedOnAGig"
  parameters={atPath("/finances", "crew")}
  args={{ gigs: [], tours: [] }}
  play={async ({ canvas }) => {
    const list = within(canvas.getByRole("list", { name: de.mine }));
    await expect(list.getByText("Club Kabelsalat, Leipzig")).toBeVisible();
    await expect(list.queryByRole("link", { name: "Club Kabelsalat, Leipzig" })).toBeNull();
    await expect(list.getAllByRole("button")).toHaveLength(3);
  }}
/>
