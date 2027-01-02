<script module lang="ts">
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import { buildMember } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import GigAttendance from "./GigAttendance.svelte";

  const [coming, missing, open] = [buildMember(), buildMember(), buildMember()];
  const answers = [
    { userId: coming.id, answer: "yes" as const },
    { userId: missing.id, answer: "no" as const },
  ];
  const de = getIntlayer("GigAttendance", "de");
  const en = getIntlayer("GigAttendance", "en");
  const roster = getIntlayer("RsvpAvatars", "de");

  const { Story } = defineMeta({
    title: "Gig/GigAttendance",
    component: GigAttendance,
    args: { members: [coming, missing, open], answers },
    parameters: asRole("crew"),
  });
</script>

<Story
  name="Shows who is coming, not coming and open"
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("heading", { name: de.heading })).toBeVisible();
    await userEvent.click(canvas.getByRole("button"));
    const dialog = within(await canvas.findByRole("dialog", { name: de.heading }));
    const rowOf = (name: string) => dialog.getByText(name).closest("li");
    await expect(rowOf(coming.name)).toHaveTextContent(roster.rsvpAnswer.yes);
    await expect(rowOf(missing.name)).toHaveTextContent(roster.rsvpAnswer.no);
    await expect(rowOf(open.name)).toHaveTextContent(roster.open);
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.heading })).toBeVisible();
  }}
/>
