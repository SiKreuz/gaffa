<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import { formatter } from "#lib/format.js";
  import { buildMember } from "#lib/testing/fixtures.js";

  import RsvpSummary from "./RsvpSummary.svelte";

  const me = buildMember({ name: "Lena Vogt" });
  const yes = buildMember({ name: "Jonas Berg" });
  const no = buildMember({ name: "Ana Ruiz" });
  const open = buildMember({ name: "Tom Weber" });
  const members = [me, yes, no, open];
  const rsvps = [
    { userId: yes.id, answer: "yes" as const, answeredBy: null },
    { userId: no.id, answer: "no" as const, answeredBy: null },
  ];
  const pictured = members.map((member) =>
    member === open ? member : { ...member, avatarVersion: 1 },
  );

  const de = getIntlayer("RsvpSummary", "de");
  const en = getIntlayer("RsvpSummary", "en");

  const { Story } = defineMeta({
    title: "Rsvp/RsvpSummary",
    component: RsvpSummary,
    args: { members, rsvps },
  });
</script>

<Story
  name="Answers"
  play={async ({ canvas }) => {
    const roster = within(canvas.getByRole("list", { name: de.answers }));
    await expect(roster.getByText("JB")).toHaveAttribute("aria-hidden", "true");
    await expect(roster.getByText(yes.name).closest("li")).toHaveTextContent(de.rsvpAnswer.yes);
    await expect(roster.getByText(no.name).closest("li")).toHaveTextContent(de.rsvpAnswer.no);
    await expect(roster.getByText(open.name).closest("li")).toHaveTextContent(de.open);
    await expect(canvas.getByText(de.inCount({ yes: 1, total: 4 }))).toBeVisible();
    await expect(
      canvas.getByText(de.declined({ count: 1, names: "Ana" }), { exact: false }),
    ).toBeVisible();
    await expect(
      canvas.getByText(de.pending({ count: 2, names: formatter("de").list(["Lena", "Tom"]) }), {
        exact: false,
      }),
    ).toBeVisible();
  }}
/>

<Story
  name="Missing pictures"
  args={{ members: pictured }}
  play={async ({ canvas }) => {
    const answers = within(canvas.getByRole("list", { name: de.answers }));
    for (const initials of ["LV", "JB", "AR", "TW"]) {
      await expect(await answers.findByText(initials, {}, { timeout: 5000 })).toBeVisible();
    }
  }}
/>

<Story
  name="Everyone answered"
  args={{
    rsvps: members.map((member) => ({ userId: member.id, answer: "yes" as const })),
  }}
  play={async ({ canvas }) => {
    const count = de.inCount({ yes: 4, total: 4 });
    await expect(canvas.getByText(count).closest("p")?.textContent?.trim()).toBe(count);
  }}
/>

<Story
  name="Without avatars"
  args={{ avatars: false }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("list", { name: de.answers })).toBeNull();
    await expect(canvas.getByText(de.inCount({ yes: 1, total: 4 }))).toBeVisible();
  }}
/>

<Story
  name="Answered by someone else"
  args={{ rsvps: [{ userId: yes.id, answer: "yes", answeredBy: "Kim Admin" }] }}
  play={async ({ canvas }) => {
    const roster = within(canvas.getByRole("list", { name: de.answers }));
    await expect(roster.getByText(yes.name).closest("li")).toHaveTextContent(
      de.answeredBy({ name: "Kim Admin" }),
    );
    await expect(roster.getByText(no.name).closest("li")).not.toHaveTextContent(
      de.answeredBy({ name: "Kim Admin" }),
    );
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    const roster = within(canvas.getByRole("list", { name: en.answers }));
    await expect(roster.getByText(open.name).closest("li")).toHaveTextContent(en.open);
    await expect(canvas.getByText(en.inCount({ yes: 1, total: 4 }))).toBeVisible();
    await expect(
      canvas.getByText(en.pending({ count: 2, names: formatter("en").list(["Lena", "Tom"]) }), {
        exact: false,
      }),
    ).toBeVisible();
  }}
/>
