<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import Button from "@gaffa/ui/Button.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";
  import { userEvent as browserUserEvent } from "vitest/browser";

  import { submittedActions } from "#lib/testing/dom.js";
  import { setActionResult } from "#lib/testing/forms.js";
  import { asRole } from "#lib/testing/roles.js";

  import ConfirmButton from "./ConfirmButton.svelte";
  import SectionForm from "./SectionForm.svelte";

  const { Story } = defineMeta({ title: "Components/SectionForm" });

  const de = getIntlayer("SectionForm", "de");
  const fieldLabel = faker.lorem.word();
  const otherAction = faker.lorem.words(2);
  const deleteLabel = faker.lorem.words(3);
</script>

{#snippet template(args: { oncancel?: () => void; upload?: boolean })}
  <SectionForm action="?/save" {...args}>
    <label class="flex flex-col gap-1.5 text-sm">
      {fieldLabel}
      <Input name="notes" />
    </label>
  </SectionForm>
{/snippet}

{#snippet withOtherActions()}
  <SectionForm action="?/save">
    <label class="flex flex-col gap-1.5 text-sm">
      {fieldLabel}
      <Input name="notes" />
    </label>
    {#snippet extra()}
      <Button type="submit" formaction="?/other" formnovalidate>{otherAction}</Button>
      <ConfirmButton message={deleteLabel} label={deleteLabel} formaction="?/delete" />
    {/snippet}
  </SectionForm>
{/snippet}

<Story
  name="EnterSaves"
  template={withOtherActions}
  play={async ({ canvas, canvasElement }) => {
    const actions = submittedActions(canvasElement);
    await browserUserEvent.type(
      canvas.getByRole("textbox", { name: fieldLabel }),
      `${faker.lorem.word()}{Enter}`,
    );
    await expect(actions).toStrictEqual(["?/save"]);
    await expect(await canvas.findByText(de.saved)).toBeVisible();
  }}
/>

<Story
  name="Saved"
  {template}
  play={async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: fieldLabel }), faker.lorem.sentence());
    await userEvent.click(canvas.getByRole("button", { name: de.save }));
    await expect(await canvas.findByText(de.saved)).toBeVisible();
  }}
/>

<Story
  name="Invalid"
  {template}
  beforeEach={() => {
    setActionResult({ type: "failure", status: 400 });
  }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.save }));
    await expect(await canvas.findByText(de.checkInput)).toBeVisible();
  }}
/>

<Story
  name="Cancel"
  args={{ oncancel: fn() }}
  {template}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.cancel }));
    await expect(args.oncancel).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="Upload"
  args={{ upload: true }}
  {template}
  play={async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("form")).toHaveAttribute(
      "enctype",
      "multipart/form-data",
    );
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  {template}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: fieldLabel })).toBeDisabled();
    await expect(canvas.queryByRole("button", { name: de.save })).toBeNull();
  }}
/>
