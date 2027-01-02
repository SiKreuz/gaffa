<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import { buildScopedEntry, buildPerson, buildReceipt } from "#lib/testing/financeFixtures.js";
  import { atPath } from "#lib/testing/roles.js";

  import OwnEntriesSection from "./OwnEntriesSection.svelte";

  const de = getIntlayer("OwnEntriesSection", "de");
  const en = getIntlayer("OwnEntriesSection", "en");
  const deForm = getIntlayer("EntryForm", "de");
  const deMeta = getIntlayer("EntryMeta", "de");
  const deList = getIntlayer("EntryList", "de");

  const engineer = buildPerson();
  const crewPage = atPath(`/gigs/${faker.string.uuid()}`, "crew");

  const cables = buildScopedEntry({
    direction: "expense",
    category: "gear",
    amount: 24.9,
    date: "2026-11-14",
    heldBy: engineer,
    createdById: engineer.id,
    receipt: buildReceipt(),
  });
  const parking = buildScopedEntry({
    direction: "expense",
    category: "travel",
    amount: 8,
    date: "2026-11-13",
    heldBy: engineer,
    createdById: engineer.id,
    settledAt: new Date("2026-11-20T10:00:00Z"),
  });

  const { Story } = defineMeta({
    title: "Finance/OwnEntriesSection",
    component: OwnEntriesSection,
    parameters: crewPage,
    args: { entries: [], date: "2026-11-14", userId: engineer.id, errors: {} },
  });
</script>

<Story
  name="Empty"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: de.title })).toBeVisible();
    await expect(canvas.getByText(de.noEntries)).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.addExpense })).toBeVisible();
  }}
/>

<Story
  name="Filled"
  args={{ entries: [cables, parking] }}
  play={async ({ canvas }) => {
    const list = canvas.getByRole("list", { name: de.title });
    await expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    await expect(within(list).getByText(deMeta.states.open)).toBeVisible();
    await expect(within(list).getByText(deMeta.states.paidBack)).toBeVisible();
    await expect(within(list).queryByText(engineer.name, { exact: false })).toBeNull();
    await expect(canvas.queryByRole("table")).toBeNull();
  }}
/>

<Story
  name="EditsAnOpenOne"
  args={{ entries: [cables, parking] }}
  play={async ({ canvas, userEvent }) => {
    const anyEntry = new RegExp(String(deList.editEntry({ category: ".+", date: ".+" })), "u");
    const edit = canvas.getAllByRole("button", { name: anyEntry });
    await expect(edit).toHaveLength(1);
    await userEvent.click(edit[0] ?? canvas.getByRole("list"));
    await expect(canvas.getByRole("heading", { name: deForm.editTitle })).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: deForm.amount })).toHaveValue("24,9");
  }}
/>

<Story
  name="Locked once settled"
  args={{ entries: [cables], locked: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("listitem")).toBeVisible();
    await expect(canvas.queryByRole("button")).toBeNull();
  }}
/>

<Story
  name="SubmitsAReceipt"
  globals={{ viewport: { value: "mobile2" } }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.addExpense }));
    await expect(canvas.getByRole("heading", { name: deForm.submitTitle })).toBeVisible();
    await expect(canvas.queryByRole("group", { name: deForm.whoPaid })).toBeNull();
    await expect(canvasElement.querySelector("form")).toHaveFormValues({
      heldById: engineer.id,
      direction: "expense",
    });
    await expect(canvas.getByRole("button", { name: deForm.submit })).toBeEnabled();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ entries: [cables] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.title })).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.addExpense })).toBeVisible();
  }}
/>
