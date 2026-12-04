<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";

  import { buildChecklistItem } from "#lib/testing/checklistFixtures.js";

  import ChecklistRow from "./ChecklistRow.svelte";

  const today = "2026-10-28";
  const manual = { ...buildChecklistItem(), kind: "manual" as const };
  const de = getIntlayer("ChecklistRow", "de");
  const en = getIntlayer("ChecklistRow", "en");
  const due = { de: getIntlayer("checklist", "de").due, en: getIntlayer("checklist", "en").due };
  const doneBy = faker.person.firstName();

  const { Story } = defineMeta({
    title: "Checklist/ChecklistRow",
    component: ChecklistRow,
    args: {
      item: manual,
      dueDate: "2026-10-24",
      today,
      details: { doneBy: null, effect: null, link: null },
    },
  });
</script>

<Story
  name="Overdue"
  play={async ({ canvas }) => {
    const toggle = canvas.getByRole("button", { name: manual.label });
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await expect(canvas.getByText(due.de.daysAgo({ days: 4 }))).toBeVisible();
  }}
/>

<Story
  name="Done"
  args={{
    item: { ...manual, done: true, doneBy },
    details: { doneBy, effect: null, link: null },
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: manual.label })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(canvas.getByText(de.doneBy({ name: doneBy }))).toBeVisible();
    await expect(canvas.queryByText(due.de.daysAgo({ days: 4 }))).toBeNull();
  }}
/>

<Story
  name="Linked"
  args={{
    item: { ...manual, check: "invoice", kind: "linked" },
    details: { doneBy: null, effect: "invoice", link: null },
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.effect.invoice)).toBeVisible();
  }}
/>

<Story
  name="Derived"
  args={{
    item: { ...manual, check: "travel", kind: "derived" },
    dueDate: "2026-10-31",
    details: { doneBy: null, effect: null, link: { hint: "noCar", section: "travel" } },
  }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button")).toBeNull();
    await expect(canvas.getByText(de.openChecksItself)).toBeInTheDocument();
    await expect(
      canvas.getByRole("link", { name: `${de.hint.noCar} · ${de.section.travel}` }),
    ).toHaveAttribute("href", "#travel");
    await expect(canvas.getByText(due.de.inDays({ days: 3 }))).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{
    item: { ...manual, check: "travel", kind: "derived" },
    dueDate: "2026-10-31",
    details: { doneBy: null, effect: null, link: { hint: "noCar", section: "travel" } },
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.openChecksItself)).toBeInTheDocument();
    await expect(
      canvas.getByRole("link", { name: `${en.hint.noCar} · ${en.section.travel}` }),
    ).toBeVisible();
    await expect(canvas.getByText(due.en.inDays({ days: 3 }))).toBeVisible();
  }}
/>

<Story
  name="Without a due date"
  args={{ dueDate: null }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(manual.label)).toBeVisible();
    await expect(canvas.queryByText(due.de.daysAgo({ days: 4 }))).toBeNull();
    await expect(canvas.queryByText(due.de.today)).toBeNull();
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
