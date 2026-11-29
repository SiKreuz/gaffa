<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import {
    buildGigChoice,
    buildOwnEntry,
    buildPerson,
    buildReceipt,
  } from "#lib/testing/financeFixtures.js";
  import { atPath } from "#lib/testing/roles.js";

  import MyFinances from "./MyFinances.svelte";

  const de = getIntlayer("MyFinances", "de");
  const en = getIntlayer("MyFinances", "en");
  const { validation } = getIntlayer("messages", "de");
  const deForm = getIntlayer("EntryForm", "de");
  const deMeta = getIntlayer("EntryMeta", "de");

  const me = buildPerson();
  const kabelsalat = buildGigChoice({ venue: { name: "Club Kabelsalat", city: "Leipzig" } });
  const gigs = [kabelsalat, buildGigChoice(), buildGigChoice()];

  const entries = [
    buildOwnEntry({
      direction: "expense",
      category: "travel",
      amount: 96.4,
      note: "Diesel Bus",
      heldBy: me,
      createdById: me.id,
      receipt: buildReceipt(),
      gig: kabelsalat,
    }),
    buildOwnEntry({
      direction: "expense",
      category: "travel",
      amount: 12,
      note: "Maut und Parken",
      heldBy: me,
      createdById: me.id,
      gig: kabelsalat,
    }),
  ];

  const { Story } = defineMeta({
    title: "Finance/MyFinances",
    component: MyFinances,
    parameters: atPath("/finances", "viewer"),
    globals: { viewport: { value: "mobile2" } },
    args: { entries, gigs, userId: me.id, form: null },
  });
</script>

<Story
  name="MyEntries"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: de.title, level: 1 })).toBeVisible();
    const list = canvas.getByRole("list", { name: de.mine });
    await expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    await expect(within(list).getAllByText(deMeta.states.open)).toHaveLength(2);
    await expect(
      within(list).getAllByRole("link", { name: "Club Kabelsalat, Leipzig" })[0],
    ).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.submitReceipt })).toBeVisible();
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
  name="SubmitsAReceipt"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.submitReceipt }));
    const sheet = within(canvas.getByRole("dialog", { name: de.submitReceipt }));
    const form = sheet.getByRole("button", { name: deForm.submit }).closest("form");
    await expect(form).toHaveAttribute("action", "?/submit");
    await expect(form).toHaveAttribute("enctype", "multipart/form-data");
    await userEvent.click(sheet.getByRole("button", { name: de.gig }));
    await userEvent.click(canvas.getByRole("option", { name: /Club Kabelsalat/u }));
    await expect(form).toHaveFormValues({ gigId: kabelsalat.id, heldById: me.id });
    await expect(sheet.getByRole("radio", { name: deForm.paidMyself })).toBeChecked();
    await expect(sheet.getByLabelText(deForm.receipt)).toBeVisible();
  }}
/>

<Story
  name="AsksForTheGig"
  args={{
    form: { section: "settlement", errors: { gigId: validation.gigRequired }, values: {} },
  }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.submitReceipt }));
    await expect(canvas.getByText(validation.gigRequired)).toBeVisible();
  }}
/>

<Story
  name="SoundEngineer"
  parameters={atPath("/finances", "crew")}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.submitReceipt }));
    const sheet = within(canvas.getByRole("dialog", { name: de.submitReceipt }));
    await expect(sheet.queryByRole("group", { name: deForm.whoPaid })).toBeNull();
    const form = sheet.getByRole("button", { name: deForm.submit }).closest("form");
    await expect(form).toHaveFormValues({ heldById: me.id, direction: "expense" });
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.title, level: 1 })).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.submitReceipt })).toBeVisible();
  }}
/>
