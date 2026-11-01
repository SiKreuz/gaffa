<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { buildChecklistTemplateItem } from "#lib/testing/checklistFixtures.js";
  import { posted } from "#lib/testing/dom.js";

  import ChecklistTemplateEditor from "./ChecklistTemplateEditor.svelte";

  const travel = buildChecklistTemplateItem({ dueOffsetDays: -28, check: "travel" });
  const guests = buildChecklistTemplateItem({ dueOffsetDays: -3 });
  const thanks = buildChecklistTemplateItem({ dueOffsetDays: 3 });

  const { Story } = defineMeta({
    title: "Checklist/ChecklistTemplateEditor",
    component: ChecklistTemplateEditor,
    args: { items: [travel, guests, thanks], errors: {} },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas, canvasElement }) => {
    const preparation = canvas.getByRole("group", { name: "Vorbereitung" });
    await expect(preparation).toContainElement(canvas.getByDisplayValue(travel.label));
    const gigWeek = canvas.getByRole("group", { name: "Gig-Woche" });
    await expect(gigWeek).toContainElement(canvas.getByDisplayValue(guests.label));
    const after = canvas.getByRole("group", { name: "Nach dem Gig" });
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
    await expect(canvas.getByText("Die Vorlage ist leer.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Aufgabe hinzufügen" }));
    await userEvent.type(canvas.getByRole("textbox", { name: "Aufgabe" }), "Plakate drucken");
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Fällig" }), "ohne Termin");
    await expect(canvas.queryByRole("spinbutton", { name: "Anzahl" })).toBeNull();
    await userEvent.selectOptions(
      canvas.getByRole("combobox", { name: "Hakt sich ab, wenn …" }),
      "GEMA gemeldet",
    );
    await expect(posted(canvasElement, "items")).toEqual([
      { label: "Plakate drucken", amount: null, unit: "none", check: "gema" },
    ]);
  }}
/>

<Story
  name="Removing"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: `${guests.label} entfernen` }));
    await expect(posted(canvasElement, "items")).toHaveLength(2);
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { items: "Jede Prüfung darf nur einmal vorkommen" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Jede Prüfung darf nur einmal vorkommen")).toBeVisible();
  }}
/>
