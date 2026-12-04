<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import Field from "@gaffa/ui/Field.svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn, waitFor } from "storybook/test";
  import type { ComponentProps } from "svelte";
  import { assert } from "vitest";

  import type { VenueId } from "#lib/ids.js";
  import type { QuickCreateResult } from "#lib/quickCreate.js";
  import { hiddenValue } from "#lib/testing/dom.js";
  import { fakeId } from "#lib/testing/ids.js";

  import EntityPicker from "./EntityPicker.svelte";

  const de = getIntlayer("QuickCreateForm", "de");
  const en = getIntlayer("QuickCreateForm", "en");
  const picker = getIntlayer("EntityPicker", "de");
  const label = faker.lorem.words(2);
  const cityLabel = faker.lorem.word();
  const entities = faker.helpers
    .uniqueArray(faker.company.name, 3)
    .map((name) => ({ id: fakeId("venue"), name, city: faker.location.city() }));
  const typed = faker.lorem.words(3);
  const city = faker.location.city();
  const createdId = fakeId("venue");
  const nameError = faker.lorem.sentence();
  const generalError = faker.lorem.sentence();
  const submit = fn();

  function answering(result: QuickCreateResult<VenueId>) {
    return fn(() => Promise.resolve(result));
  }

  const { Story } = defineMeta({
    title: "Components/EntityPicker",
    component: EntityPicker,
    args: {
      entities,
      name: "entityId",
      placeholder: faker.lorem.words(2),
      searchLabel: faker.lorem.words(2),
      emptyText: faker.lorem.sentence(),
      title: faker.lorem.words(2),
      createLabel: (query: string) => `+ ${query}`,
      createTitle: faker.lorem.words(2),
      fields: [{ key: "city", label: cityLabel }],
      quickCreate: answering({ ok: true, created: { id: createdId, name: typed, city } }),
    },
  });
</script>

{#snippet field(args: ComponentProps<typeof EntityPicker>)}
  <Field {label}><EntityPicker {...args} /></Field>
{/snippet}

<Story
  name="Picks an entity"
  template={field}
  play={async ({ args, canvas, canvasElement, userEvent }) => {
    const second = entities[1];
    assert(second);
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.click(
      canvas.getByRole("option", { name: new RegExp(RegExp.escape(second.name), "u") }),
    );

    await expect(canvas.getByRole("button", { name: label })).toHaveTextContent(second.name);
    await expect(hiddenValue(canvasElement, "entityId")).toBe(second.id);
    await expect(args.quickCreate).not.toHaveBeenCalled();
  }}
/>

<Story
  name="Creates and selects a new entity"
  args={{ oncreated: fn() }}
  template={field}
  play={async ({ args, canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.type(canvas.getByRole("combobox"), typed);
    await userEvent.click(canvas.getByRole("option", { name: `+ ${typed}` }));
    await waitFor(() => expect(canvas.getByRole("textbox", { name: de.name })).toHaveFocus());
    await expect(canvas.getByRole("textbox", { name: de.name })).toHaveValue(typed);
    await userEvent.type(canvas.getByRole("textbox", { name: cityLabel }), city);
    await userEvent.click(canvas.getByRole("button", { name: de.create }));

    await expect(args.quickCreate).toHaveBeenCalledWith({ name: typed, city });
    await expect(args.oncreated).toHaveBeenCalledOnce();
    await expect(canvas.getByRole("button", { name: label })).toHaveTextContent(typed);
    await expect(hiddenValue(canvasElement, "entityId")).toBe(createdId);
  }}
/>

<Story
  name="Creates on Enter without submitting the form"
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.type(canvas.getByRole("combobox"), `${typed}{Enter}`);
    await waitFor(() => expect(canvas.getByRole("textbox", { name: de.name })).toHaveFocus());
    await userEvent.keyboard("{Enter}");

    await expect(args.quickCreate).toHaveBeenCalledOnce();
    await expect(submit).not.toHaveBeenCalled();
  }}
>
  {#snippet template(args)}
    <form
      onsubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <Field {label}><EntityPicker {...args} /></Field>
    </form>
  {/snippet}
</Story>

<Story
  name="Shows a field error"
  args={{ quickCreate: answering({ ok: false, errors: { name: nameError } }) }}
  template={field}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.type(canvas.getByRole("combobox"), `${typed}{Enter}`);
    await userEvent.click(await canvas.findByRole("button", { name: de.create }));

    await expect(await canvas.findByText(nameError)).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: de.name })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  }}
/>

<Story
  name="Shows a general error"
  args={{ quickCreate: answering({ ok: false, errors: { _: generalError } }) }}
  template={field}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.type(canvas.getByRole("combobox"), `${typed}{Enter}`);
    await userEvent.click(await canvas.findByRole("button", { name: de.create }));

    await expect(await canvas.findByRole("alert")).toHaveTextContent(generalError);
  }}
/>

<Story
  name="Says when creating failed"
  args={{ quickCreate: answering({ ok: false, errors: {} }) }}
  template={field}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.type(canvas.getByRole("combobox"), `${typed}{Enter}`);
    await userEvent.click(await canvas.findByRole("button", { name: de.create }));

    await expect(await canvas.findByRole("alert")).toHaveTextContent(de.failed);
  }}
/>

<Story
  name="Cancel returns to the search"
  template={field}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.type(canvas.getByRole("combobox"), `${typed}{Enter}`);
    await userEvent.click(await canvas.findByRole("button", { name: de.cancel }));

    await expect(canvas.getByRole("combobox")).toHaveValue(typed);
    await expect(args.quickCreate).not.toHaveBeenCalled();
  }}
/>

<Story
  name="Lists an entity once when it is passed twice"
  args={{ entities: [...entities, ...entities.slice(0, 1)] }}
  template={field}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));

    await expect(canvas.getAllByRole("option")).toHaveLength(entities.length);
  }}
/>

<Story
  name="Clearable"
  args={{ clearable: true, value: entities[0]?.id }}
  template={field}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: picker.clear }));

    await expect(hiddenValue(canvasElement, "entityId")).toBe("");
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  template={field}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.type(canvas.getByRole("combobox"), `${typed}{Enter}`);

    await expect(await canvas.findByRole("button", { name: en.create })).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.cancel })).toBeVisible();
  }}
/>
