<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildChecklistItem } from "#lib/testing/checklistFixtures.js";
  import { posted } from "#lib/testing/dom.js";

  import ChecklistEditor from "./ChecklistEditor.svelte";

  const hotel = buildChecklistItem({ dueOffsetDays: -28 });
  const thanks = buildChecklistItem({ dueOffsetDays: null });
  const invoice = buildChecklistItem({ check: "invoice", dueOffsetDays: 1 });

  const renamed = faker.lorem.words(2);
  const error = faker.lorem.sentence();

  const de = getIntlayer("ChecklistEditor", "de");
  const en = getIntlayer("ChecklistEditor", "en");

  const { Story } = defineMeta({
    title: "Checklist/ChecklistEditor",
    component: ChecklistEditor,
    args: { items: [hotel, thanks], errors: {} },
  });
</script>

<Story
  name="LinkedItemsStay"
  args={{ items: [invoice, thanks] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByDisplayValue(invoice.label)).toBeVisible();
    await expect(
      canvas.queryByRole("button", { name: de.removeTask({ task: invoice.label }) }),
    ).toBeNull();
    await expect(canvas.getByText(de.fixed)).toBeInTheDocument();
    await expect(
      canvas.getByRole("button", { name: de.removeTask({ task: thanks.label }) }),
    ).toBeVisible();
  }}
/>

<Story
  name="Renaming"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const label = canvas.getByDisplayValue(hotel.label);
    await userEvent.clear(label);
    await userEvent.type(label, renamed);
    await expect(posted(canvasElement, "items")).toEqual([
      { id: hotel.id, label: renamed, amount: 4, unit: "weeksBefore" },
      { id: thanks.id, label: thanks.label, amount: null, unit: "none" },
    ]);
  }}
/>

<Story
  name="Removing"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: de.removeTask({ task: thanks.label }) }),
    );
    await expect(posted(canvasElement, "items")).toHaveLength(1);
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { items: error } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(error)).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getAllByRole("textbox", { name: en.task })).toHaveLength(2);
    await expect(
      canvas.getByRole("button", { name: en.removeTask({ task: thanks.label }) }),
    ).toBeVisible();
  }}
/>
