<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import { buildChecklistTemplateItem } from "#lib/testing/checklistFixtures.js";
  import { posted } from "#lib/testing/dom.js";

  import ChecklistTemplateEditor from "./ChecklistTemplateEditor.svelte";

  const travel = buildChecklistTemplateItem({ dueOffsetDays: -28, check: "travel" });
  const guests = buildChecklistTemplateItem({ dueOffsetDays: -3 });
  const thanks = buildChecklistTemplateItem({ dueOffsetDays: 3 });

  const newTask = faker.lorem.words(2);
  const error = faker.lorem.sentence();

  const de = getIntlayer("ChecklistTemplateEditor", "de");
  const en = getIntlayer("ChecklistTemplateEditor", "en");
  const due = getIntlayer("DueInput", "de");

  const { Story } = defineMeta({
    title: "Checklist/ChecklistTemplateEditor",
    component: ChecklistTemplateEditor,
    args: { items: [travel, guests, thanks], errors: {} },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas, canvasElement }) => {
    const preparation = canvas.getByRole("group", { name: de.phase.preparation });
    await expect(preparation).toContainElement(canvas.getByDisplayValue(travel.label));
    const gigWeek = canvas.getByRole("group", { name: de.phase.gigWeek });
    await expect(gigWeek).toContainElement(canvas.getByDisplayValue(guests.label));
    const after = canvas.getByRole("group", { name: de.phase.after });
    await expect(after).toContainElement(canvas.getByDisplayValue(thanks.label));
    await expect(posted(canvasElement, "items")).toEqual([
      { label: travel.label, amount: 4, unit: "weeksBefore", check: "travel" },
      { label: guests.label, amount: 3, unit: "daysBefore", check: null },
      { label: thanks.label, amount: 3, unit: "daysAfter", check: null },
    ]);
  }}
/>

<Story
  name="Empty"
  args={{ items: [] }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByText(de.empty)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: de.addTask }));
    await userEvent.type(canvas.getByRole("textbox", { name: de.task }), newTask);
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: due.due }), due.unit.none);
    await expect(canvas.queryByRole("spinbutton", { name: due.amount })).toBeNull();
    await userEvent.selectOptions(
      canvas.getByRole("combobox", { name: de.checksWhen }),
      de.check.gema,
    );
    await expect(posted(canvasElement, "items")).toEqual([
      { label: newTask, amount: null, unit: "none", check: "gema" },
    ]);
  }}
/>

<Story
  name="TypingTheAmount"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const preparation = canvas.getByRole("group", { name: de.phase.preparation });
    const amount = within(preparation).getByRole("spinbutton", { name: due.amount });
    await userEvent.clear(amount);
    await expect(amount).toHaveFocus();
    await expect(preparation).toContainElement(amount);
    await userEvent.keyboard("1");
    await expect(amount).toHaveFocus();
    await userEvent.tab();
    await expect(preparation).toContainElement(canvas.getByDisplayValue(travel.label));
    await userEvent.click(canvas.getByRole("heading", { name: de.phase.preparation }));
    const gigWeek = canvas.getByRole("group", { name: de.phase.gigWeek });
    await expect(gigWeek).toContainElement(canvas.getByDisplayValue(travel.label));
    await expect(posted(canvasElement, "items")).toContainEqual({
      label: travel.label,
      amount: 1,
      unit: "weeksBefore",
      check: "travel",
    });
  }}
/>

<Story
  name="Removing"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: de.removeTask({ task: guests.label }) }),
    );
    await expect(posted(canvasElement, "items")).toHaveLength(2);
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
    await expect(canvas.getByRole("group", { name: en.phase.preparation })).toBeVisible();
    await expect(canvas.getAllByRole("combobox", { name: en.checksWhen })[0]).toHaveDisplayValue(
      en.check.travel,
    );
    await expect(canvas.getByRole("button", { name: en.addTask })).toBeVisible();
  }}
/>
