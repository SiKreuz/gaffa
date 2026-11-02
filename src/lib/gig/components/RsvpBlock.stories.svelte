<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import { buildMember } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import RsvpBlock from "./RsvpBlock.svelte";

  const me = buildMember();
  const yes = buildMember();
  const no = buildMember();
  const open = buildMember();
  const members = [me, yes, no, open];
  const rsvps = [
    { userId: yes.id, answer: "yes" as const },
    { userId: no.id, answer: "no" as const },
  ];

  const de = getIntlayer("RsvpBlock", "de");
  const en = getIntlayer("RsvpBlock", "en");

  const { Story } = defineMeta({
    title: "Gig/RsvpBlock",
    component: RsvpBlock,
    args: { members, rsvps, userId: me.id },
  });
</script>

<Story
  name="Open"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: de.rsvpAnswer.yes })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    await expect(canvas.getByRole("button", { name: de.rsvpAnswer.no })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    await expect(canvas.getByText("1 von 4 dabei")).toBeVisible();
  }}
/>

<Story
  name="Roster"
  play={async ({ canvas }) => {
    const roster = within(canvas.getByRole("list", { name: de.answers }));
    await expect(roster.getByText(yes.name).closest("li")).toHaveTextContent(de.rsvpAnswer.yes);
    await expect(roster.getByText(no.name).closest("li")).toHaveTextContent(de.rsvpAnswer.no);
    await expect(roster.getByText(open.name).closest("li")).toHaveTextContent(de.open);
  }}
/>

<Story
  name="Answering"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.rsvpAnswer.yes }));

    await expect(canvas.getByRole("button", { name: de.rsvpAnswer.yes })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(canvas.getByText("2 von 4 dabei")).toBeVisible();
  }}
/>

<Story
  name="Answered"
  args={{ rsvps: [...rsvps, { userId: me.id, answer: "no" }] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: de.rsvpAnswer.no })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: de.rsvpAnswer.yes })).toBeEnabled();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.heading })).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.rsvpAnswer.yes })).toBeVisible();
    await expect(canvas.getByText("1 of 4 in")).toBeVisible();
    const roster = within(canvas.getByRole("list", { name: en.answers }));
    await expect(roster.getByText(open.name).closest("li")).toHaveTextContent(en.open);
  }}
/>
