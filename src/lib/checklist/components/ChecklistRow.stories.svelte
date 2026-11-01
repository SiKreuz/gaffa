<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, fn } from "storybook/test";

  import { buildChecklistItem } from "#lib/testing/checklistFixtures.js";

  import ChecklistRow from "./ChecklistRow.svelte";

  const today = "2026-10-28";
  const manual = { ...buildChecklistItem(), kind: "manual" as const };

  const { Story } = defineMeta({
    title: "Checklist/ChecklistRow",
    component: ChecklistRow,
    args: {
      item: manual,
      dueDate: "2026-10-24",
      today,
      details: { note: null, link: null },
    },
  });
</script>

<Story
  name="Overdue"
  play={async ({ canvas }) => {
    const toggle = canvas.getByRole("button", { name: manual.label });
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await expect(canvas.getByText("seit 4 Tagen")).toBeVisible();
  }}
/>

<Story
  name="Done"
  args={{
    item: { ...manual, done: true, doneBy: "Max" },
    details: { note: "erledigt von Max", link: null },
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: manual.label })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(canvas.getByText("erledigt von Max")).toBeVisible();
    await expect(canvas.queryByText("seit 4 Tagen")).toBeNull();
  }}
/>

<Story
  name="Derived"
  args={{
    item: { ...manual, check: "travel", kind: "derived" },
    dueDate: "2026-10-31",
    details: { note: null, link: { text: "Noch kein Auto ausgewählt · Fahrt", section: "travel" } },
  }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button")).toBeNull();
    await expect(canvas.getByText("offen, hakt sich automatisch ab")).toBeInTheDocument();
    await expect(canvas.getByRole("link", { name: /Noch kein Auto/u })).toHaveAttribute(
      "href",
      "#travel",
    );
    await expect(canvas.getByText("in 3 Tagen")).toBeVisible();
  }}
/>

<Story
  name="Without a due date"
  args={{ dueDate: null }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(manual.label)).toBeVisible();
    await expect(canvas.queryByText(/Tagen|heute|morgen|bis/u)).toBeNull();
  }}
/>

<Story
  name="Ticking"
  args={{ ontoggle: fn() }}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: manual.label }));
    await expect(args.ontoggle).toHaveBeenCalledWith(true);
  }}
/>
