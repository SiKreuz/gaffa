<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import { buildMember } from "#lib/testing/fixtures.js";
  import { setActionResult } from "#lib/testing/forms.js";
  import { fakeId } from "#lib/testing/ids.js";
  import { buildRehearsal } from "#lib/testing/rehearsalFixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import RehearsalRow from "./RehearsalRow.svelte";

  const seriesId = fakeId("rehearsalSeries");

  const rehearsal = buildRehearsal({
    date: "2026-11-17",
    start: "19:00",
    end: "22:00",
    notes: "Neue Setlist",
  });
  const [me, lea, max] = [buildMember(), buildMember(), buildMember()];
  const members = [lea, me, max];
  const answered = {
    ...rehearsal,
    rsvps: [
      { userId: lea.id, answer: "yes" as const },
      { userId: max.id, answer: "no" as const },
    ],
  };
  const de = getIntlayer("RehearsalRow", "de");
  const rsvp = getIntlayer("RsvpAvatars", "de");
  const en = getIntlayer("RehearsalRow", "en");
  const fields = getIntlayer("RehearsalFields", "de");
  const confirm = getIntlayer("ConfirmButton", "de");
  const sectionForm = getIntlayer("SectionForm", "de");
  const editor = getIntlayer("RehearsalEditor", "de");
  const editLabel = de.editRehearsal({ date: "Dienstag, 17. November 2026" });
  const today = "2026-11-14";

  const { Story } = defineMeta({
    title: "Rehearsal/RehearsalRow",
    component: RehearsalRow,
    args: { rehearsal, members, userId: me.id, today, errors: {} },
  });
</script>

<Story
  name="Multi-day"
  args={{
    rehearsal: {
      ...rehearsal,
      date: "2026-11-13",
      endDate: "2026-11-15",
      start: "18:00",
      end: "16:00",
    },
  }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { name: /Fr 13\. Nov 18:00 – So 15\. Nov 16:00/u }),
    ).toBeVisible();
  }}
/>

<Story
  name="Multi-day English"
  globals={{ locale: "en" }}
  args={{
    rehearsal: {
      ...rehearsal,
      date: "2026-11-13",
      endDate: "2026-11-15",
      start: "18:00",
      end: "16:00",
    },
  }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { name: /Fri 13 Nov 18:00 – Sun 15 Nov 16:00/u }),
    ).toBeVisible();
  }}
/>

<Story
  name="Multi-day editing"
  args={{
    rehearsal: {
      ...rehearsal,
      date: "2026-11-13",
      endDate: "2026-11-15",
      start: "18:00",
      end: "16:00",
    },
  }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole("button", {
        name: de.editRehearsal({ date: "Freitag, 13. November 2026" }),
      }),
    );
    await expect(canvas.getByLabelText(fields.lastDay)).toHaveValue("15.11.2026");
  }}
/>

<Story
  name="Series"
  args={{ rehearsal: { ...rehearsal, series: { id: seriesId, weekday: "tue", until: null } } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.every.tue)).toBeVisible();
    await expect(canvas.queryByText(de.detached)).toBeNull();
  }}
/>

<Story
  name="Detached"
  args={{
    rehearsal: {
      ...rehearsal,
      series: { id: seriesId, weekday: "tue", until: null },
      detached: true,
    },
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.every.tue)).toBeVisible();
    await expect(canvas.getByText(de.detached)).toBeVisible();
  }}
/>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByText("19:00–22:00")).toBeVisible();
    await expect(canvas.getByText(rehearsal.place)).toBeVisible();
    await expect(canvas.getByText("Neue Setlist")).toBeVisible();
    await expect(canvas.getByText("17")).toBeVisible();
    await expect(canvas.queryByText(de.cancelled)).toBeNull();
    await expect(canvas.queryByText(de.every.tue)).toBeNull();
  }}
/>

<Story
  name="Roster"
  args={{ rehearsal: answered }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole("button", {
        name: rsvp.showAnswers({ count: rsvp.inCount({ yes: 1, total: 3 }) }),
      }),
    );
    const dialog = within(
      await canvas.findByRole("dialog", { name: "Dienstag, 17. November 2026" }),
    );
    const roster = within(dialog.getByRole("list", { name: rsvp.answers }));
    await expect(roster.getByText(lea.name).closest("li")).toHaveTextContent(rsvp.rsvpAnswer.yes);
    await expect(roster.getByText(max.name).closest("li")).toHaveTextContent(rsvp.rsvpAnswer.no);
    await expect(roster.getByText(me.name).closest("li")).toHaveTextContent(rsvp.open);
    await userEvent.click(dialog.getByRole("button", { name: rsvp.close }));
    await expect(canvas.getByText(de.open)).toBeVisible();
    await expect(canvas.getByRole("group", { name: /19:00–22:00/u })).toBeVisible();
  }}
/>

<Story
  name="Answering"
  args={{ rehearsal: answered }}
  play={async ({ canvas, userEvent }) => {
    const yes = canvas.getByRole("button", { name: de.rsvpAnswer.yes });
    await expect(yes).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(yes);
    await expect(yes).toHaveAttribute("aria-pressed", "true");
    await expect(
      canvas.getByRole("button", {
        name: rsvp.showAnswers({ count: rsvp.inCount({ yes: 2, total: 3 }) }),
      }),
    ).toBeVisible();
    await expect(canvas.queryByText(de.open)).toBeNull();
  }}
/>

<Story
  name="AnswerFailed"
  args={{ rehearsal: answered }}
  beforeEach={() => {
    setActionResult({ type: "failure", status: 400 });
  }}
  play={async ({ canvas, userEvent }) => {
    const yes = canvas.getByRole("button", { name: de.rsvpAnswer.yes });
    await userEvent.click(yes);
    await expect(yes).toHaveAttribute("aria-pressed", "false");
  }}
/>

<Story
  name="AnswerError"
  args={{ errors: { _: "Ungültige Antwort" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent("Ungültige Antwort");
  }}
/>

<Story
  name="Cancelled"
  args={{ rehearsal: { ...rehearsal, cancelled: true } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.cancelled)).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.reinstate })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: de.rsvpAnswer.yes })).toBeNull();
  }}
/>

<Story
  name="Editing"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: editLabel }));
    await expect(canvas.getByLabelText(fields.date)).toHaveFocus();
    await expect(canvas.getByLabelText(fields.date)).toHaveValue("17.11.2026");
    await expect(canvas.getByLabelText(fields.start)).toHaveValue("19:00");
    await expect(canvas.getByLabelText(fields.place)).toHaveValue(rehearsal.place);
    const cancelRehearsal = canvas.getByRole("button", { name: editor.cancelRehearsal });
    await expect(cancelRehearsal).toHaveAttribute("formaction", "?/cancel");
    await expect(cancelRehearsal).toHaveAttribute("formnovalidate");
    await userEvent.click(canvas.getByRole("button", { name: editor.delete }));
    const dialog = canvas.getByRole("dialog", {
      name: editor.confirmDelete({ date: "Di. 17.11.2026" }),
    });
    await expect(dialog).toBeVisible();
    await expect(within(dialog).getByRole("button", { name: editor.delete })).toHaveAttribute(
      "formaction",
      "?/delete",
    );
    await expect(within(dialog).getByRole("button", { name: confirm.cancel })).toBeVisible();
  }}
/>

<Story
  name="ClosingEditor"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: editLabel }));
    await userEvent.click(canvas.getByRole("button", { name: sectionForm.cancel }));
    await expect(canvas.queryByLabelText(fields.date)).toBeNull();
    await expect(canvas.getByRole("button", { name: editLabel })).toHaveFocus();
  }}
/>

<Story
  name="EditingCancelled"
  args={{ rehearsal: { ...rehearsal, cancelled: true } }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: editLabel }));
    await expect(canvas.queryByRole("button", { name: editor.cancelRehearsal })).toBeNull();
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { end: "Ende muss nach dem Beginn liegen" }, editing: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(fields.end)).toHaveAccessibleDescription(
      "Ende muss nach dem Beginn liegen",
    );
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: editLabel })).toBeNull();
    await expect(canvas.getByRole("button", { name: de.rsvpAnswer.no })).toBeVisible();
  }}
/>

<Story
  name="ViewerCancelled"
  args={{ rehearsal: { ...rehearsal, cancelled: true } }}
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: de.reinstate })).toBeNull();
  }}
/>

<Story
  name="English"
  args={{ rehearsal: { ...rehearsal, cancelled: true } }}
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.cancelled)).toBeVisible();
    await expect(canvas.getByText("Tue")).toBeVisible();
  }}
/>
