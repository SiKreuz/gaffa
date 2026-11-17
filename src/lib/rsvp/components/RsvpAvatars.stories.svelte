<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import { buildMember } from "#lib/testing/fixtures.js";

  import RsvpAvatars from "./RsvpAvatars.svelte";

  const me = buildMember({ name: "Lena Vogt" });
  const yes = buildMember({ name: "Jonas Berg" });
  const no = buildMember({ name: "Ana Ruiz" });
  const members = [me, yes, no];
  const rsvps = [
    { userId: yes.id, answer: "yes" as const, answeredBy: null },
    { userId: no.id, answer: "no" as const, answeredBy: "Kim Admin" },
  ];
  const title = "Donnerstag, 19. November 2026";

  const de = getIntlayer("RsvpAvatars", "de");
  const en = getIntlayer("RsvpAvatars", "en");

  const { Story } = defineMeta({
    title: "Rsvp/RsvpAvatars",
    component: RsvpAvatars,
    args: { members, rsvps, title },
  });
</script>

<Story
  name="Closed"
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", {
        name: de.showAnswers({ count: de.inCount({ yes: 1, total: 3 }) }),
      }),
    ).toBeVisible();
    await expect(canvas.queryByRole("dialog")).toBeNull();
  }}
/>

<Story
  name="Opened"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button"));
    const dialog = within(await canvas.findByRole("dialog", { name: title }));
    const roster = within(dialog.getByRole("list", { name: de.answers }));
    await expect(roster.getByText(yes.name).closest("li")).toHaveTextContent(de.rsvpAnswer.yes);
    await expect(roster.getByText(no.name).closest("li")).toHaveTextContent(
      de.answeredBy({ name: "Kim Admin" }),
    );
    await expect(roster.getByText(me.name).closest("li")).toHaveTextContent(de.open);
    await expect(dialog.getByText(de.inCount({ yes: 1, total: 3 }))).toBeVisible();
    await userEvent.click(dialog.getByRole("button", { name: de.close }));
    await expect(canvas.queryByRole("dialog")).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole("button", {
        name: en.showAnswers({ count: en.inCount({ yes: 1, total: 3 }) }),
      }),
    );
    const dialog = within(await canvas.findByRole("dialog", { name: title }));
    await expect(dialog.getByRole("list", { name: en.answers })).toHaveTextContent(en.open);
    await expect(dialog.getByRole("button", { name: en.close })).toBeVisible();
  }}
/>
