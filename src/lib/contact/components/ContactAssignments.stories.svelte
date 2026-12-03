<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildAct } from "#lib/testing/actFixtures.js";
  import { buildFestivalSummary } from "#lib/testing/festivalFixtures.js";
  import { buildVenue } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import ContactAssignments from "./ContactAssignments.svelte";

  const venue = buildVenue();
  const act = buildAct();
  const assigned = { kind: "venue", id: venue.id, name: venue.name } as const;

  const { Story } = defineMeta({
    title: "Contact/ContactAssignments",
    component: ContactAssignments,
    args: {
      assignments: [assigned],
      venues: [venue],
      acts: [act],
      festivals: [buildFestivalSummary()],
      errors: {},
    },
  });

  const de = getIntlayer("ContactAssignments", "de");
  const en = getIntlayer("ContactAssignments", "en");
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: de.title })).toBeVisible();
    await expect(canvas.getByRole("link", { name: venue.name })).toHaveAttribute(
      "href",
      `/venues/${venue.id}`,
    );
    const remove = canvas.getByRole("button", { name: de.remove({ name: venue.name }) });
    await expect(remove.closest("form")).toHaveAttribute("action", "?/unassign");
  }}
/>

<Story
  name="Assigns a band"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.kind.act }));
    await userEvent.click(canvas.getByRole("button", { name: de.pickAct }));
    await userEvent.click(
      canvas.getByRole("option", { name: new RegExp(RegExp.escape(act.name), "u") }),
    );

    const submit = canvas.getByRole("button", { name: de.assign });
    const form = submit.closest("form");
    await expect(form).toHaveAttribute("action", "?/assign");
    await expect(form?.querySelector("[name=kind]")).toHaveValue("act");
    await expect(form?.querySelector("[name=ownerId]")).toHaveValue(act.id);
  }}
/>

<Story
  name="Empty"
  args={{ assignments: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.empty)).toBeVisible();
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { ownerId: "Bitte eine Venue oder Band wählen" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Bitte eine Venue oder Band wählen")).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: venue.name })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: de.assign })).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.title })).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.assign })).toBeVisible();
  }}
/>
