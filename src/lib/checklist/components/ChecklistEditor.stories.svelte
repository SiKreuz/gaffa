<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { buildChecklistItem } from "#lib/testing/checklistFixtures.js";
  import { posted } from "#lib/testing/dom.js";

  import ChecklistEditor from "./ChecklistEditor.svelte";

  const hotel = buildChecklistItem({ dueOffsetDays: -28 });
  const thanks = buildChecklistItem({ dueOffsetDays: null });

  const { Story } = defineMeta({
    title: "Checklist/ChecklistEditor",
    component: ChecklistEditor,
    args: { items: [hotel, thanks], errors: {} },
  });
</script>

<Story
  name="Renaming"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const label = canvas.getByDisplayValue(hotel.label);
    await userEvent.clear(label);
    await userEvent.type(label, "Hotel buchen");
    await expect(posted(canvasElement, "items")).toEqual([
      { id: hotel.id, label: "Hotel buchen", amount: 4, unit: "weeksBefore" },
      { id: thanks.id, label: thanks.label, amount: null, unit: "none" },
    ]);
  }}
/>

<Story
  name="Removing"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: `${thanks.label} entfernen` }));
    await expect(posted(canvasElement, "items")).toHaveLength(1);
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { items: "Aufgabe fehlt" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Aufgabe fehlt")).toBeVisible();
  }}
/>
