<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";

  import { buildLedgerEntry } from "#lib/testing/financeFixtures.js";

  import EntryForm from "./EntryForm.svelte";

  const de = getIntlayer("EntryForm", "de");
  const en = getIntlayer("EntryForm", "en");
  const deForm = getIntlayer("SectionForm", "de");

  const fuel = buildLedgerEntry({
    direction: "expense",
    category: "travel",
    amount: 96.4,
    date: "2026-11-14",
  });

  const blank = {
    id: null,
    direction: "income" as const,
    category: "fee" as const,
    amount: null,
    date: "2026-11-14",
    note: "",
  };

  const { Story } = defineMeta({
    title: "Finance/EntryForm",
    component: EntryForm,
    args: { draft: blank, errors: {}, onsaved: fn(), oncancel: fn() },
  });
</script>

<Story
  name="New"
  play={async ({ canvas, canvasElement, userEvent, args }) => {
    await expect(canvas.getByRole("heading", { name: de.newTitle })).toBeVisible();
    await expect(canvasElement.querySelector("form")).toHaveAttribute("action", "?/addEntry");
    await userEvent.type(canvas.getByRole("textbox", { name: de.amount }), "235,5");
    await userEvent.click(canvas.getByRole("button", { name: deForm.save }));
    await expect(args.onsaved).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="CategorySetsDirection"
  play={async ({ canvas, userEvent }) => {
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: de.category }), "catering");
    await expect(canvas.getByRole("combobox", { name: de.direction })).toHaveValue("expense");
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: de.category }), "merch");
    await expect(canvas.getByRole("combobox", { name: de.direction })).toHaveValue("income");
  }}
/>

<Story
  name="Existing"
  args={{ draft: fuel }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("heading", { name: de.editTitle })).toBeVisible();
    await expect(canvasElement.querySelector("form")).toHaveAttribute("action", "?/updateEntry");
    await expect(canvas.getByRole("textbox", { name: de.amount })).toHaveValue("96,4");
    await expect(canvas.getByRole("textbox", { name: de.note })).toHaveValue(fuel.note);
    await expect(canvasElement.querySelector("input[name=id]")).toHaveValue(fuel.id);
    await expect(canvas.getByRole("button", { name: de.delete })).toBeVisible();
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { amount: "Bitte einen Betrag über 0 angeben" } }}
  play={async ({ canvas }) => {
    const amount = canvas.getByRole("textbox", { name: de.amount });
    await expect(amount).toHaveAttribute("aria-invalid", "true");
    await expect(canvas.getByText("Bitte einen Betrag über 0 angeben")).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ draft: fuel }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.editTitle })).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: en.amount })).toHaveValue("96.4");
    await expect(canvas.getByRole("combobox", { name: en.category })).toHaveDisplayValue(
      en.categories.travel,
    );
  }}
/>
