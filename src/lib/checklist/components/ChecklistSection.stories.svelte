<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { buildChecklistItem } from "#lib/testing/checklistFixtures.js";
  import { posted } from "#lib/testing/dom.js";
  import {
    buildGigBasics,
    buildGigDeal,
    buildGigDetail,
    buildGigTravel,
  } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import ChecklistSection from "./ChecklistSection.svelte";

  const gig = buildGigDetail({
    basics: buildGigBasics({ date: "2026-11-21" }),
    travel: buildGigTravel({ cars: [] }),
    deal: buildGigDeal({ dealType: "fixedFee" }),
  });

  const hotel = buildChecklistItem({ dueOffsetDays: -28 });
  const shirts = buildChecklistItem({ dueOffsetDays: -21, done: true, doneBy: "Max" });
  const travel = buildChecklistItem({ dueOffsetDays: -21, check: "travel" });
  const guests = buildChecklistItem({ dueOffsetDays: -3 });
  const invoice = buildChecklistItem({ dueOffsetDays: 1, check: "invoice" });

  const { Story } = defineMeta({
    title: "Checklist/ChecklistSection",
    component: ChecklistSection,
    args: {
      items: [hotel, shirts, travel, guests, invoice],
      gig,
      songCount: 8,
      today: "2026-10-28",
      errors: {},
    },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "Checkliste" })).toBeVisible();
    await expect(canvas.getByText("1 von 5 erledigt")).toBeVisible();
    await expect(canvas.getByRole("progressbar", { name: "Checkliste" })).toHaveAttribute(
      "aria-valuenow",
      "1",
    );
    await expect(canvas.getByRole("heading", { name: "Vorbereitung 1/3" })).toBeVisible();
    await expect(canvas.getByRole("heading", { name: "Gig-Woche 0/1" })).toBeVisible();
    await expect(canvas.getByRole("heading", { name: "Nach dem Gig 0/1" })).toBeVisible();
    await expect(canvas.getByText("seit 4 Tagen")).toBeVisible();
    await expect(canvas.getByText("erledigt von Max")).toBeVisible();
    await expect(canvas.getByText("setzt Rechnung auf „Gestellt“")).toBeVisible();
    await expect(
      canvas.getByRole("link", { name: /Noch kein Auto ausgewählt · Fahrt/u }),
    ).toBeVisible();
  }}
/>

<Story
  name="Without the invoice on an unpaid gig"
  args={{ gig: { ...gig, deal: buildGigDeal({ dealType: "unpaid" }) } }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(invoice.label)).toBeNull();
    await expect(canvas.getByText("1 von 4 erledigt")).toBeVisible();
  }}
/>

<Story
  name="Adding"
  play={async ({ canvas, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: "Neue Aufgabe" });
    await userEvent.type(field, "Plakate drucken");
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Fällig" }), "am Gig-Tag");
    await expect(canvas.getByRole("button", { name: "Hinzufügen" })).toBeEnabled();
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { label: "Bitte eine Aufgabe angeben" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Bitte eine Aufgabe angeben")).toBeVisible();
  }}
/>

<Story
  name="Editing"
  args={{ editing: true }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByDisplayValue(hotel.label)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: `${guests.label} entfernen` }));
    const items = posted(canvasElement, "items");
    await expect(items).toHaveLength(4);
    await expect(items).toContainEqual({
      id: hotel.id,
      label: hotel.label,
      amount: 4,
      unit: "weeksBefore",
    });
  }}
/>

<Story
  name="Empty"
  args={{ items: [] }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Checkliste: Vorlage übernehmen" }),
    ).toBeVisible();
    await expect(canvas.queryByRole("heading", { name: "Checkliste" })).toBeNull();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("heading", { name: "Checkliste" })).toBeNull();
    await expect(canvas.queryByText(hotel.label)).toBeNull();
  }}
/>
