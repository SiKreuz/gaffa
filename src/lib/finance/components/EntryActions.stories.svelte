<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn, within } from "storybook/test";

  import { receiptDraft } from "../finance";
  import type { EntryDraft, OpenEntry } from "../finance";
  import EntryActions from "./EntryActions.svelte";

  const de = getIntlayer("EntryActions", "de");
  const en = getIntlayer("EntryActions", "en");

  const date = "2026-12-02";
  const travel: EntryDraft = {
    direction: "expense",
    category: "travel",
    amount: 230.73,
    date,
    note: "",
  };
  const support: EntryDraft = {
    direction: "expense",
    category: "support",
    amount: 80.5,
    date,
    note: "Mondfabrik",
  };
  const blank: OpenEntry = {
    ...travel,
    id: null,
    amount: null,
    heldBy: null,
    payLater: false,
    receipt: null,
  };
  const receipt = receiptDraft(date, null);

  const { Story } = defineMeta({
    title: "Finance/EntryActions",
    component: EntryActions,
    args: { books: true, blank, receipt, drafts: [travel, support], onstart: fn() },
  });
</script>

<Story
  name="AddsAnEntry"
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.add }));
    await expect(args.onstart).toHaveBeenCalledOnce();
    await expect(args.onstart).toHaveBeenCalledWith(blank);
  }}
/>

<Story
  name="AddsAnExpense"
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.addExpense }));
    await expect(args.onstart).toHaveBeenCalledOnce();
    await expect(args.onstart).toHaveBeenCalledWith(receipt);
  }}
/>

<Story
  name="TakesADraftOver"
  play={async ({ args, canvas, userEvent }) => {
    const group = within(canvas.getByRole("group", { name: de.takeOver }));
    await expect(group.getAllByRole("button")).toHaveLength(2);
    await userEvent.click(group.getByRole("button", { name: /Mondfabrik/u }));
    await expect(args.onstart).toHaveBeenCalledOnce();
    await expect(args.onstart).toHaveBeenCalledWith({
      ...support,
      id: null,
      heldBy: null,
      payLater: false,
      receipt: null,
    });
  }}
/>

<Story
  name="ShowsCategoryAndAmount"
  args={{ drafts: [travel] }}
  play={async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: new RegExp(de.categories.travel, "u") });
    await expect(button.textContent.replaceAll(" ", " ")).toContain("230,73 €");
  }}
/>

<Story
  name="Member"
  args={{ books: false }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: de.addExpense })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: de.add })).toBeNull();
    await expect(canvas.queryByRole("group", { name: de.takeOver })).toBeNull();
  }}
/>

<Story
  name="NothingToTakeOver"
  args={{ drafts: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("group", { name: de.takeOver })).toBeNull();
  }}
/>

<Story
  name="LongNoteOnAPhone"
  args={{ drafts: [{ ...support, note: faker.lorem.words(12) }] }}
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvasElement }) => {
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: en.add })).toBeVisible();
    await expect(canvas.getByRole("group", { name: en.takeOver })).toBeVisible();
  }}
/>
