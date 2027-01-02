<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import Button from "@gaffa/ui/Button.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";
  import { userEvent as browserUserEvent } from "vitest/browser";

  import { submittedActions } from "#lib/testing/dom.js";
  import { holdActions, setActionResult } from "#lib/testing/forms.js";
  import { asRole } from "#lib/testing/roles.js";

  import ConfirmButton from "./ConfirmButton.svelte";
  import SectionForm from "./SectionForm.svelte";

  const { Story } = defineMeta({ title: "Components/SectionForm" });

  const de = getIntlayer("SectionForm", "de");
  const { notSaved } = getIntlayer("SaveFailed", "de");
  const guard = getIntlayer("UnsavedChangesGuard", "de");
  const guardEn = getIntlayer("UnsavedChangesGuard", "en");
  const fieldLabel = faker.lorem.word();
  const otherAction = faker.lorem.words(2);
  const deleteLabel = faker.lorem.words(3);

  let notesInput: HTMLInputElement | undefined = $state();

  function clearNotes() {
    if (notesInput) {
      notesInput.value = "";
      notesInput.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }
</script>

{#snippet clearedOnSave(args: { oncancel?: () => void })}
  <SectionForm action="?/save" oncancel={args.oncancel} onsaved={clearNotes}>
    <label class="flex flex-col gap-1.5 text-sm">
      {fieldLabel}
      <Input name="notes" bind:ref={notesInput} />
    </label>
  </SectionForm>
{/snippet}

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
  name="ClearedAfterSavingStaysClean"
  args={{ oncancel: fn() }}
  template={clearedOnSave}
  play={async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: fieldLabel });
    await userEvent.type(field, faker.lorem.word());
    await userEvent.click(canvas.getByRole("button", { name: de.save }));
    await expect(field).toHaveValue("");
    await userEvent.click(canvas.getByRole("button", { name: de.cancel }));
    await expect(args.oncancel).toHaveBeenCalledOnce();
    await expect(canvas.queryByRole("dialog", { name: guard.title })).toBeNull();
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
  name="SavesOnceWhileRunning"
  {template}
  play={async ({ canvas, userEvent }) => {
    const { sent, release } = holdActions();
    await browserUserEvent.type(
      canvas.getByRole("textbox", { name: fieldLabel }),
      `${faker.lorem.word()}{Enter}{Enter}`,
    );
    await userEvent.keyboard("{Control>}{Enter}{/Control}");
    await expect(sent).toHaveLength(1);
    release();
    await expect(await canvas.findByText(de.saved)).toBeVisible();
  }}
/>

<Story
  name="FailedSaveKeepsTheForm"
  args={{ oncancel: fn() }}
  {template}
  beforeEach={() => {
    setActionResult({ type: "error", error: { status: 500, message: faker.lorem.sentence() } });
  }}
  play={async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: fieldLabel });
    const notes = faker.lorem.sentence();
    await userEvent.type(field, notes);
    await userEvent.click(canvas.getByRole("button", { name: de.save }));
    await expect(await canvas.findByText(notSaved)).toBeVisible();
    await expect(field).toHaveValue(notes);
    await userEvent.click(canvas.getByRole("button", { name: de.cancel }));
    await expect(await canvas.findByRole("dialog", { name: guard.title })).toBeVisible();
    await expect(args.oncancel).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: guard.keepEditing }));
    setActionResult();
    await userEvent.click(canvas.getByRole("button", { name: de.save }));
    await expect(await canvas.findByText(de.saved)).toBeVisible();
    await expect(canvas.queryByText(notSaved)).toBeNull();
  }}
/>

<Story
  name="EditedWhileSavingStaysUnsaved"
  args={{ oncancel: fn() }}
  {template}
  play={async ({ args, canvas, userEvent }) => {
    const { release } = holdActions();
    const field = canvas.getByRole("textbox", { name: fieldLabel });
    await userEvent.type(field, faker.lorem.word());
    await userEvent.keyboard("{Control>}{Enter}{/Control}");
    await userEvent.type(field, faker.lorem.word());
    release();
    await expect(await canvas.findByText(de.saved)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: de.cancel }));
    await expect(await canvas.findByRole("dialog", { name: guard.title })).toBeVisible();
    await expect(args.oncancel).not.toHaveBeenCalled();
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

<Story
  name="CancelWithChangesAsks"
  args={{ oncancel: fn() }}
  {template}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: fieldLabel }), faker.lorem.word());
    await userEvent.click(canvas.getByRole("button", { name: de.cancel }));
    const dialog = await canvas.findByRole("dialog", { name: guard.title });
    const keep = canvas.getByRole("button", { name: guard.keepEditing });
    await expect(keep).toHaveFocus();
    await userEvent.click(keep);
    await expect(dialog).not.toBeVisible();
    await expect(args.oncancel).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: de.cancel }));
    await userEvent.click(await canvas.findByRole("button", { name: guard.discard }));
    await expect(args.oncancel).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="UndoneChangeLeavesAtOnce"
  args={{ oncancel: fn() }}
  {template}
  play={async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: fieldLabel });
    await userEvent.type(field, "x");
    await userEvent.clear(field);
    await userEvent.click(canvas.getByRole("button", { name: de.cancel }));
    await expect(args.oncancel).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="EscapeCancels"
  args={{ oncancel: fn() }}
  {template}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("textbox", { name: fieldLabel }));
    await userEvent.keyboard("{Escape}");
    await expect(args.oncancel).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="EscapeWithChangesAsks"
  args={{ oncancel: fn() }}
  {template}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: fieldLabel }), faker.lorem.word());
    await userEvent.keyboard("{Escape}");
    await expect(await canvas.findByRole("dialog", { name: guard.title })).toBeVisible();
    await expect(args.oncancel).not.toHaveBeenCalled();
  }}
/>

<Story
  name="ModifierEnterSaves"
  {template}
  play={async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: fieldLabel }), faker.lorem.word());
    await userEvent.keyboard("{Control>}{Enter}{/Control}");
    await expect(await canvas.findByText(de.saved)).toBeVisible();
  }}
/>

<Story
  name="ShortcutsOnALaptop"
  args={{ oncancel: fn() }}
  {template}
  globals={{ viewport: { value: "laptop" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: de.save })).toHaveAttribute(
      "aria-keyshortcuts",
      expect.stringMatching(/^(Control|Meta)\+Enter$/u),
    );
    await expect(canvas.getByRole("button", { name: de.cancel })).toHaveAttribute(
      "aria-keyshortcuts",
      "Escape",
    );
  }}
/>

<Story
  name="English"
  args={{ oncancel: fn() }}
  {template}
  globals={{ locale: "en" }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: fieldLabel }), faker.lorem.word());
    await userEvent.keyboard("{Escape}");
    await expect(await canvas.findByRole("dialog", { name: guardEn.title })).toBeVisible();
    await expect(canvas.getByRole("button", { name: guardEn.discard })).toBeVisible();
  }}
/>
