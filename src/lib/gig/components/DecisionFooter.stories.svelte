<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { formatter } from "#lib/format.js";
  import { buildMember } from "#lib/testing/fixtures.js";

  import DecisionFooter from "./DecisionFooter.svelte";

  const [lena, mara, tim] = [buildMember(), buildMember(), buildMember()];
  const members = [lena, mara, tim];
  const said = (member: { id: string }, answer: "yes" | "no") => ({
    userId: member.id,
    answer,
    answeredBy: null,
  });

  const de = getIntlayer("DecisionFooter", "de");
  const en = getIntlayer("DecisionFooter", "en");
  const close = getIntlayer("CloseGigButton", "de");
  const reminderDay = "2027-05-15";
  const planned = { kind: "planned", on: reminderDay } as const;
  const sent = { kind: "sent", on: reminderDay } as const;

  const { Story } = defineMeta({
    title: "Gig/DecisionFooter",
    component: DecisionFooter,
    args: { members, rsvps: [said(lena, "yes")] },
  });
</script>

<Story
  name="Waiting"
  play={async ({ canvas }) => {
    await expect(canvas.getByText(`Noch offen: ${mara.name} und ${tim.name}.`)).toBeVisible();
    const confirm = canvas.getByRole("button", { name: de.confirm });
    await expect(confirm.closest("form")).toHaveAttribute("action", "?/confirm");
    await expect(canvas.getByRole("button", { name: close.decline.trigger })).toBeVisible();
  }}
/>

<Story
  name="AllIn"
  args={{ rsvps: [said(lena, "yes"), said(mara, "yes"), said(tim, "yes")] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.allIn)).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.confirmGig })).toBeVisible();
    await expect(canvas.getByRole("button", { name: close.decline.trigger })).toBeVisible();
  }}
/>

<Story
  name="SomeoneOut"
  args={{ rsvps: [said(lena, "yes"), said(mara, "no")] }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByText(
        `${mara.name} kann nicht. Ablehnen, oder ohne ${mara.name} spielen und bestätigen.`,
      ),
    ).toBeVisible();
    const buttons = canvas.getAllByRole("button").map((button) => button.textContent?.trim());
    await expect(buttons).toStrictEqual([de.confirm, close.decline.submit]);
  }}
/>

<Story
  name="SeveralOut"
  args={{ rsvps: [said(mara, "no"), said(tim, "no")] }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByText(`${mara.name} und ${tim.name} können nicht.`, { exact: false }),
    ).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ rsvps: [said(lena, "yes"), said(mara, "yes"), said(tim, "yes")] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.allIn)).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.confirmGig })).toBeVisible();
  }}
/>

<Story
  name="ReminderPlanned"
  args={{ answerReminder: planned }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByText(de.reminderPlanned({ date: formatter("de").date(reminderDay) })),
    ).toBeVisible();
  }}
/>

<Story
  name="ReminderSent"
  args={{ answerReminder: sent }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByText(de.reminderSent({ date: formatter("de").date(reminderDay) })),
    ).toBeVisible();
  }}
/>

<Story
  name="ReminderPlannedEnglish"
  globals={{ locale: "en" }}
  args={{ answerReminder: planned }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByText(en.reminderPlanned({ date: formatter("en").date(reminderDay) })),
    ).toBeVisible();
  }}
/>
