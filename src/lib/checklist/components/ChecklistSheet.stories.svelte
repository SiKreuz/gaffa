<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, fn, waitFor, within } from "storybook/test";
  import { userEvent as browserUserEvent } from "vitest/browser";

  import { buildChecklistItem } from "#lib/testing/checklistFixtures.js";
  import { posted } from "#lib/testing/dom.js";
  import {
    buildGigBasics,
    buildGigDeal,
    buildGigDetail,
    buildGigTravel,
  } from "#lib/testing/fixtures.js";
  import { holdActions, setActionResult } from "#lib/testing/forms.js";
  import { asRole } from "#lib/testing/roles.js";

  import ChecklistSheet from "./ChecklistSheet.svelte";

  const gig = buildGigDetail({
    basics: buildGigBasics({ date: "2026-11-21" }),
    travel: buildGigTravel({ cars: [] }),
    deal: buildGigDeal({ dealType: "fixedFee" }),
  });

  const doneBy = faker.person.firstName();
  const hotel = buildChecklistItem({ dueOffsetDays: -28 });
  const shirts = buildChecklistItem({ dueOffsetDays: -21, done: true, doneBy });
  const travel = buildChecklistItem({ dueOffsetDays: -21, check: "travel" });
  const guests = buildChecklistItem({ dueOffsetDays: -3 });
  const invoice = buildChecklistItem({ dueOffsetDays: 1, check: "invoice" });

  const error = faker.lorem.sentence();

  const de = getIntlayer("ChecklistSheet", "de");
  const { notSaved } = getIntlayer("SaveFailed", "de");
  const en = getIntlayer("ChecklistSheet", "en");
  const row = getIntlayer("ChecklistRow", "de");
  const editor = getIntlayer("ChecklistEditor", "de");
  const { due } = getIntlayer("checklist", "de");

  const { Story } = defineMeta({
    title: "Checklist/ChecklistSheet",
    component: ChecklistSheet,
    args: {
      onsection: fn(),
      items: [hotel, shirts, travel, guests, invoice],
      gig,
      songCount: 8,
      today: "2026-10-28",
      errors: {},
    },
  });
</script>

<Story
  name="Pill"
  play={async ({ canvas }) => {
    const pill = canvas.getByRole("button", { name: new RegExp(de.title, "u") });
    await expect(pill).toHaveAccessibleName(
      new RegExp(
        `${de.title}.*${de.progress({ done: 1, total: 5 })}.*${de.overdue({ count: 1 })}`,
        "u",
      ),
    );
    await expect(canvas.queryByRole("dialog")).toBeNull();
  }}
/>

<Story
  name="CancelledGig"
  args={{ gig: { ...gig, basics: { ...gig.basics, status: "cancelled" } } }}
  play={async ({ canvas }) => {
    const pill = canvas.getByRole("button", { name: new RegExp(de.title, "u") });
    await expect(pill).toHaveAccessibleName(
      new RegExp(`${de.title}.*${de.progress({ done: 1, total: 5 })}`, "u"),
    );
    await expect(pill).not.toHaveAccessibleName(new RegExp(de.overdue({ count: 1 }), "u"));
  }}
/>

<Story
  name="Opened"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: new RegExp(de.title, "u") }));
    const sheet = within(canvas.getByRole("dialog", { name: de.title }));
    await expect(sheet.getByText(de.progress({ done: 1, total: 5 }))).toBeVisible();
    await expect(sheet.getByText(hotel.label)).toBeVisible();
    await expect(sheet.getByText(due.daysAgo({ days: 4 }))).toBeVisible();
    await expect(sheet.getByText(row.doneBy({ name: doneBy }))).toBeVisible();
    await expect(sheet.getByText(guests.label)).not.toBeVisible();
    await userEvent.click(sheet.getByText(`${de.phase.gigWeek}`));
    await expect(sheet.getByText(guests.label)).toBeVisible();
  }}
/>

<Story
  name="Adding"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: new RegExp(de.title, "u") }));
    const sheet = within(canvas.getByRole("dialog"));
    await userEvent.type(sheet.getByRole("textbox", { name: de.newTask }), faker.lorem.words(2));
    await userEvent.selectOptions(
      sheet.getByRole("combobox", { name: de.due }),
      de.quickDue.gigDay,
    );
    await expect(sheet.getByRole("button", { name: de.add })).toBeEnabled();
  }}
/>

<Story
  name="AddsOnceWhileRunning"
  args={{ open: true }}
  play={async ({ canvas }) => {
    const sheet = within(canvas.getByRole("dialog"));
    const { sent, release } = holdActions();
    await browserUserEvent.type(
      sheet.getByRole("textbox", { name: de.newTask }),
      `${faker.lorem.words(2)}{Enter}{Enter}`,
    );
    await expect(sent).toHaveLength(1);
    await expect(sheet.getByRole("button", { name: de.add })).toBeDisabled();
    release();
    await waitFor(() => expect(sheet.getByRole("button", { name: de.add })).toBeEnabled());
  }}
/>

<Story
  name="FailedAddKeepsTheTask"
  args={{ open: true }}
  beforeEach={() => {
    setActionResult({ type: "error", error: { status: 500, message: faker.lorem.sentence() } });
  }}
  play={async ({ canvas, userEvent }) => {
    const sheet = within(canvas.getByRole("dialog"));
    const field = sheet.getByRole("textbox", { name: de.newTask });
    const task = faker.lorem.words(2);
    await userEvent.type(field, task);
    await userEvent.click(sheet.getByRole("button", { name: de.add }));
    await expect(await sheet.findByText(notSaved)).toBeVisible();
    await expect(field).toHaveValue(task);
  }}
/>

<Story
  name="FailedTickSaysSoInTheSheet"
  args={{ open: false }}
  beforeEach={() => {
    setActionResult({ type: "error", error: { status: 500, message: faker.lorem.sentence() } });
  }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: new RegExp(de.title, "u") }));
    const sheet = within(canvas.getByRole("dialog"));
    await userEvent.click(sheet.getByRole("button", { name: hotel.label }));
    await expect(await sheet.findByText(notSaved)).toBeVisible();
    await userEvent.click(sheet.getByRole("button", { name: de.close }));
    await userEvent.click(canvas.getByRole("button", { name: new RegExp(de.title, "u") }));
    await expect(sheet.queryByText(notSaved)).toBeNull();
  }}
/>

<Story
  name="DerivedLinkClosesTheSheet"
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: new RegExp(de.title, "u") }));
    const dialog = canvas.getByRole("dialog");
    const link = within(dialog).getByRole("link", {
      name: `${row.hint.noCar} · ${row.section.travel}`,
    });
    await expect(link).toHaveAttribute("href", "#travel");
    await userEvent.click(link);
    await expect(dialog).not.toBeVisible();
    await expect(args.onsection).toHaveBeenCalledWith("travel");
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { label: error }, open: true }}
  play={async ({ canvas }) => {
    await expect(within(canvas.getByRole("dialog")).getByText(error)).toBeVisible();
  }}
/>

<Story
  name="Editing"
  args={{ open: true }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const sheet = within(canvas.getByRole("dialog"));
    await userEvent.click(sheet.getByRole("button", { name: de.editList }));
    await expect(sheet.getByDisplayValue(hotel.label)).toBeVisible();
    await userEvent.click(
      sheet.getByRole("button", { name: editor.removeTask({ task: guests.label }) }),
    );
    const items = posted(canvasElement, "items");
    await expect(items).toHaveLength(4);
  }}
/>

<Story
  name="EditingHidesPaymentItemsThatDontApply"
  args={{ open: true, gig: { ...gig, deal: buildGigDeal({ dealType: "donation" }) } }}
  play={async ({ canvas, userEvent }) => {
    const sheet = within(canvas.getByRole("dialog"));
    await userEvent.click(sheet.getByRole("button", { name: de.editList }));
    await expect(sheet.getByDisplayValue(hotel.label)).toBeVisible();
    await expect(sheet.queryByDisplayValue(invoice.label)).toBeNull();
  }}
/>

<Story
  name="Closing leaves the edit mode"
  play={async ({ canvas, userEvent }) => {
    const pill = canvas.getByRole("button", { name: new RegExp(de.title, "u") });
    await userEvent.click(pill);
    await userEvent.click(
      within(canvas.getByRole("dialog")).getByRole("button", { name: de.editList }),
    );
    await userEvent.click(
      within(canvas.getByRole("dialog")).getByRole("button", { name: de.close }),
    );
    await userEvent.click(pill);
    await expect(
      within(canvas.getByRole("dialog")).getByRole("button", { name: de.editList }),
    ).toBeVisible();
  }}
/>

<Story
  name="Empty"
  args={{ items: [], open: true }}
  play={async ({ canvas }) => {
    const sheet = within(canvas.getByRole("dialog"));
    await expect(sheet.getByRole("button", { name: de.applyTemplate })).toBeVisible();
    await expect(sheet.queryByRole("textbox", { name: de.newTask })).toBeNull();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: new RegExp(de.title, "u") })).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ open: true }}
  play={async ({ canvas }) => {
    const sheet = within(canvas.getByRole("dialog", { name: en.title }));
    await expect(sheet.getByText(en.progress({ done: 1, total: 5 }))).toBeVisible();
    await expect(sheet.getByRole("textbox", { name: en.newTask })).toBeVisible();
  }}
/>
