<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import { buildRehearsal } from "#lib/testing/rehearsalFixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import RehearsalRow from "./RehearsalRow.svelte";

  const rehearsal = buildRehearsal({
    date: "2026-11-17",
    start: "19:00",
    end: "22:00",
    notes: "Neue Setlist",
  });
  const de = getIntlayer("RehearsalRow", "de");
  const en = getIntlayer("RehearsalRow", "en");
  const fields = getIntlayer("RehearsalFields", "de");
  const confirm = getIntlayer("ConfirmButton", "de");
  const sectionForm = getIntlayer("SectionForm", "de");
  const editLabel = de.editRehearsal({ date: "Dienstag, 17. November 2026" });

  const { Story } = defineMeta({
    title: "Rehearsal/RehearsalRow",
    component: RehearsalRow,
    args: { rehearsal, errors: {} },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByText("19:00–22:00")).toBeVisible();
    await expect(canvas.getByText(rehearsal.place)).toBeVisible();
    await expect(canvas.getByText("Neue Setlist")).toBeVisible();
    await expect(canvas.getByText("17")).toBeVisible();
    await expect(canvas.queryByText(de.cancelled)).toBeNull();
  }}
/>

<Story
  name="Cancelled"
  args={{ rehearsal: { ...rehearsal, cancelled: true } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.cancelled)).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.reinstate })).toBeVisible();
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
  args={{ rehearsal: { ...rehearsal, cancelled: true } }}
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: editLabel })).toBeNull();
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
