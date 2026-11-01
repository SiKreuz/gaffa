<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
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

  const { Story } = defineMeta({
    title: "Gig/RsvpBlock",
    component: RsvpBlock,
    args: { members, rsvps, userId: me.id },
  });
</script>

<Story
  name="Open"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Zusage" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    await expect(canvas.getByRole("button", { name: "Absage" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    await expect(canvas.getByText("1 von 4 dabei")).toBeVisible();
  }}
/>

<Story
  name="Roster"
  play={async ({ canvas }) => {
    const roster = within(canvas.getByRole("list", { name: "Antworten" }));
    await expect(roster.getByText(yes.name).closest("li")).toHaveTextContent("Zusage");
    await expect(roster.getByText(no.name).closest("li")).toHaveTextContent("Absage");
    await expect(roster.getByText(open.name).closest("li")).toHaveTextContent("offen");
  }}
/>

<Story
  name="Answering"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Zusage" }));

    await expect(canvas.getByRole("button", { name: "Zusage" })).toHaveAttribute(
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
    await expect(canvas.getByRole("button", { name: "Absage" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Zusage" })).toBeEnabled();
  }}
/>
