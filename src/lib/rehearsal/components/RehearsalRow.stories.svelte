<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import { buildMember } from "#lib/testing/fixtures.js";
  import { setActionResult } from "#lib/testing/forms.js";
  import { buildRehearsal } from "#lib/testing/rehearsalFixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import RehearsalRow from "./RehearsalRow.svelte";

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
  const en = getIntlayer("RehearsalRow", "en");
  const fields = getIntlayer("RehearsalFields", "de");
  const confirm = getIntlayer("ConfirmButton", "de");
  const sectionForm = getIntlayer("SectionForm", "de");
  const seriesFields = getIntlayer("RehearsalSeriesEditFields", "de");
  const seriesRehearsal = {
    ...rehearsal,
    series: { id: "series", weekday: "tue" as const, until: null },
  };

  function editForm(canvasElement: HTMLElement) {
    return canvasElement.querySelector("input[name=id]")?.closest("form");
  }
  const editLabel = de.editRehearsal({ date: "Dienstag, 17. November 2026" });
  const today = "2026-11-14";

  function rosterItems(canvas: { getByRole: (role: string, options: object) => HTMLElement }) {
    return within(canvas.getByRole("list", { name: de.answers }))
      .getAllByRole("listitem")
      .map((item) => item.textContent?.replaceAll(/\s+/gu, " ").trim());
  }

  const { Story } = defineMeta({
    title: "Rehearsal/RehearsalRow",
    component: RehearsalRow,
    args: { rehearsal, members, userId: me.id, today, errors: {} },
  });
</script>

<Story
  name="Series"
  args={{ rehearsal: { ...rehearsal, series: { id: "series", weekday: "tue", until: null } } }}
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
      series: { id: "series", weekday: "tue", until: null },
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
  play={async ({ canvas }) => {
    await expect(rosterItems(canvas)).toStrictEqual([
      `✅ ${de.rosterLabel.yes} ${lea.name}`,
      `❌ ${de.rosterLabel.no} ${max.name}`,
      `❔ ${de.rosterLabel.open} ${me.name}`,
    ]);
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
    await expect(rosterItems(canvas)[0]).toBe(`✅ ${de.rosterLabel.yes} ${lea.name}, ${me.name}`);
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
    await expect(canvas.getByLabelText(fields.date)).toHaveValue("2026-11-17");
    await expect(canvas.getByLabelText(fields.start)).toHaveValue("19:00");
    await expect(canvas.getByLabelText(fields.place)).toHaveValue(rehearsal.place);
    const cancelRehearsal = canvas.getByRole("button", { name: de.cancelRehearsal });
    await expect(cancelRehearsal).toHaveAttribute("formaction", "?/cancel");
    await expect(cancelRehearsal).toHaveAttribute("formnovalidate");
    await userEvent.click(canvas.getByRole("button", { name: de.delete }));
    const dialog = canvas.getByRole("dialog", {
      name: de.confirmDelete({ date: "Di. 17.11.2026" }),
    });
    await expect(dialog).toBeVisible();
    await expect(within(dialog).getByRole("button", { name: de.delete })).toHaveAttribute(
      "formaction",
      "?/delete",
    );
    await expect(within(dialog).getByRole("button", { name: confirm.cancel })).toBeVisible();
  }}
/>

<Story
  name="EditingSingle"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: editLabel }));
    await expect(canvas.queryByRole("group", { name: de.scope })).toBeNull();
    await expect(canvas.queryByText(de.onlyThisNote)).toBeNull();
  }}
/>

<Story
  name="EditingSeriesOnlyThis"
  args={{ rehearsal: seriesRehearsal }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: editLabel }));
    await expect(canvas.getByRole("group", { name: de.scope })).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.onlyThis })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(canvas.getByLabelText(fields.date)).toHaveValue("2026-11-17");
    await expect(canvas.getByText(de.onlyThisNote)).toBeVisible();
    await expect(editForm(canvasElement)).toHaveAttribute("action", "?/update");
    await expect(canvas.getByRole("button", { name: sectionForm.save })).toBeVisible();
  }}
/>

<Story
  name="EditingSeriesFollowing"
  args={{ rehearsal: seriesRehearsal }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: editLabel }));
    await userEvent.click(canvas.getByRole("button", { name: de.following }));
    await expect(canvas.getByRole("button", { name: de.following })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(canvas.queryByLabelText(fields.date)).toBeNull();
    await expect(canvas.getByRole("group", { name: seriesFields.weekdayLabel })).toBeVisible();
    await expect(editForm(canvasElement)).toHaveAttribute("action", "?/updateSeries");
    await expect(canvas.getByRole("button", { name: de.saveSeries })).toBeVisible();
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
    await expect(canvas.queryByRole("button", { name: de.cancelRehearsal })).toBeNull();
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
