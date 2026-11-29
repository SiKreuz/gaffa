<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn, within } from "storybook/test";

  import {
    buildGigChoice,
    buildOwnEntry,
    buildPerson,
    buildReceipt,
  } from "#lib/testing/financeFixtures.js";

  import OwnEntryList from "./OwnEntryList.svelte";

  const de = getIntlayer("OwnEntryList", "de");
  const en = getIntlayer("OwnEntryList", "en");
  const deMeta = getIntlayer("EntryMeta", "de");

  const me = buildPerson();
  const kabelsalat = buildGigChoice({ venue: { name: "Club Kabelsalat", city: "Leipzig" } });
  const label = faker.lorem.words(2);

  const diesel = buildOwnEntry({
    direction: "expense",
    category: "travel",
    amount: 96.4,
    date: "2026-11-14",
    note: "Diesel Bus",
    heldBy: me,
    createdById: me.id,
    receipt: buildReceipt(),
    gig: kabelsalat,
  });
  const repaid = buildOwnEntry({
    direction: "expense",
    category: "catering",
    amount: 12,
    date: "2026-11-13",
    note: "",
    heldBy: me,
    createdById: me.id,
    settledAt: new Date("2026-11-20T10:00:00Z"),
    gig: kabelsalat,
  });

  const { Story } = defineMeta({
    title: "Finance/OwnEntryList",
    component: OwnEntryList,
    args: { entries: [diesel, repaid], label, access: "own", userId: me.id },
  });
</script>

<Story
  name="WithGig"
  args={{ withGig: true }}
  play={async ({ canvas }) => {
    const list = canvas.getByRole("list", { name: label });
    const [first, second] = within(list).getAllByRole("listitem");
    await expect(first).toHaveTextContent("Diesel Bus");
    await expect(within(first ?? list).getByText(deMeta.states.open)).toBeVisible();
    await expect(
      within(first ?? list).getByRole("link", { name: "Club Kabelsalat, Leipzig" }),
    ).toHaveAttribute("href", `/gigs/${kabelsalat.id}#settlement`);
    await expect(second).toHaveTextContent(de.categories.catering);
    await expect(within(second ?? list).getByText(deMeta.states.paidBack)).toBeVisible();
    await expect(canvas.queryByRole("button")).toBeNull();
  }}
/>

<Story
  name="Editable"
  args={{ onedit: fn() }}
  play={async ({ canvas, userEvent, args }) => {
    const edit = canvas.getAllByRole("button", { name: /bearbeiten$/u });
    await expect(edit).toHaveLength(1);
    await userEvent.click(edit[0] ?? canvas.getByRole("list"));
    await expect(args.onedit).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ onedit: fn() }}
  play={async ({ canvas }) => {
    const name = String(en.editEntry({ category: en.categories.travel, date: "11/14" }));
    await expect(canvas.getByRole("button", { name })).toBeVisible();
  }}
/>
