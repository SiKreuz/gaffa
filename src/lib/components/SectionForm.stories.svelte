<script module lang="ts">
  import Input from "@gigorga/ui/Input.svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, fn } from "storybook/test";

  import { setActionResult } from "#lib/testing/forms.js";
  import { asRole } from "#lib/testing/roles.js";

  import SectionForm from "./SectionForm.svelte";

  const { Story } = defineMeta({ title: "Components/SectionForm" });
</script>

{#snippet template(args: { oncancel?: () => void })}
  <SectionForm action="?/save" {...args}>
    <label class="flex flex-col gap-1.5 text-sm">
      Notizen
      <Input name="notes" />
    </label>
  </SectionForm>
{/snippet}

<Story
  name="Saved"
  {template}
  play={async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: "Notizen" }), "Parkplatz hinten");
    await userEvent.click(canvas.getByRole("button", { name: "Speichern" }));
    await expect(await canvas.findByText("Gespeichert")).toBeVisible();
  }}
/>

<Story
  name="Invalid"
  {template}
  beforeEach={() => {
    setActionResult({ type: "failure", status: 400 });
  }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Speichern" }));
    await expect(await canvas.findByText("Bitte Eingaben prüfen")).toBeVisible();
  }}
/>

<Story
  name="Cancel"
  args={{ oncancel: fn() }}
  {template}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Abbrechen" }));
    await expect(args.oncancel).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  {template}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Notizen" })).toBeDisabled();
    await expect(canvas.queryByRole("button", { name: "Speichern" })).toBeNull();
  }}
/>
