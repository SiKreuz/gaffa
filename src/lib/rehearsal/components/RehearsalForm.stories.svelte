<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";

  import RehearsalForm from "./RehearsalForm.svelte";

  const de = getIntlayer("RehearsalForm", "de");
  const en = getIntlayer("RehearsalForm", "en");
  const fields = getIntlayer("RehearsalFields", "de");
  const sectionForm = getIntlayer("SectionForm", "de");

  const { Story } = defineMeta({
    title: "Rehearsal/RehearsalForm",
    component: RehearsalForm,
    args: { errors: {}, onsaved: fn(), oncancel: fn() },
  });
</script>

<Story
  name="Empty"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: de.newRehearsal })).toBeVisible();
    await expect(canvas.getByLabelText(fields.date)).toHaveValue("");
    await expect(canvas.getByRole("button", { name: sectionForm.save })).toBeVisible();
  }}
/>

<Story
  name="Cancelling"
  play={async ({ canvas, args, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: sectionForm.cancel }));
    await expect(args.oncancel).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { end: "Ende muss nach dem Beginn liegen" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Ende muss nach dem Beginn liegen")).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.newRehearsal })).toBeVisible();
  }}
/>
