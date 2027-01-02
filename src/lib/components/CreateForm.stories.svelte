<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, fn, waitFor } from "storybook/test";
  import { userEvent as browserUserEvent } from "vitest/browser";

  import { holdActions, setActionResult } from "#lib/testing/forms.js";

  import CreateForm from "./CreateForm.svelte";

  const { Story } = defineMeta({
    title: "Components/CreateForm",
    args: { title: faker.lorem.words(2), oncancel: fn() },
  });

  const de = getIntlayer("CreateForm", "de");
  const en = getIntlayer("CreateForm", "en");
  const { notSaved } = getIntlayer("SaveFailed", "de");
  const fieldLabel = faker.lorem.word();

  function failSaves() {
    setActionResult({ type: "error", error: { status: 500, message: faker.lorem.sentence() } });
  }
</script>

{#snippet template(args: { title?: string; oncancel?: () => void })}
  <CreateForm title={args.title} cancelHref="#list" oncancel={args.oncancel ?? fn()}>
    <Field label={fieldLabel}><Input name="name" /></Field>
  </CreateForm>
{/snippet}

<Story
  name="CreatesOnceWhileRunning"
  {template}
  play={async ({ args, canvas }) => {
    const { sent, release } = holdActions();
    await expect(canvas.getByRole("heading", { name: args.title })).toBeVisible();
    await browserUserEvent.type(
      canvas.getByRole("textbox", { name: fieldLabel }),
      `${faker.lorem.word()}{Enter}{Enter}`,
    );
    await expect(sent).toHaveLength(1);
    await expect(canvas.getByRole("button", { name: de.create })).toBeDisabled();
    release();
    await waitFor(() => expect(canvas.getByRole("button", { name: de.create })).toBeEnabled());
  }}
/>

<Story
  name="FailedSaveKeepsTheInput"
  {template}
  globals={{ viewport: { value: "mobile1" } }}
  beforeEach={failSaves}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: fieldLabel });
    const name = faker.company.name();
    const { release } = holdActions();
    const create = canvas.getByRole("button", { name: de.create });
    await userEvent.type(field, name);
    await userEvent.click(create);
    await waitFor(() => expect(create).not.toHaveFocus());
    release();
    await expect(await canvas.findByText(notSaved)).toBeVisible();
    await expect(create).toHaveFocus();
    await expect(field).toHaveValue(name);
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>

<Story
  name="Cancel"
  {template}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("link", { name: de.cancel }));
    await expect(args.oncancel).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="English"
  {template}
  args={{ title: undefined }}
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: en.create })).toBeVisible();
    await expect(canvas.queryByRole("heading")).toBeNull();
  }}
/>
