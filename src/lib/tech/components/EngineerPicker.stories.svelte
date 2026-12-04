<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import Field from "@gaffa/ui/Field.svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";
  import type { ComponentProps } from "svelte";

  import { hiddenValue } from "#lib/testing/dom.js";
  import { buildMember } from "#lib/testing/fixtures.js";
  import { fakeId } from "#lib/testing/ids.js";

  import { houseEngineer } from "../tech.schema";
  import EngineerPicker from "./EngineerPicker.svelte";

  const de = getIntlayer("EngineerPicker", "de");
  const en = getIntlayer("EngineerPicker", "en");
  const form = getIntlayer("QuickCreateForm", "de");
  const picker = getIntlayer("EntityPicker", "de");
  const label = faker.lorem.words(2);
  const assigned = buildMember();
  const crew = [assigned, buildMember()];
  const typed = faker.person.fullName();
  const createdId = fakeId("user");

  const { Story } = defineMeta({
    title: "Tech/EngineerPicker",
    component: EngineerPicker,
    args: {
      crew,
      name: "soundEngineer",
      quickCreate: fn(() =>
        Promise.resolve({ ok: true as const, created: { id: createdId, name: typed, city: "" } }),
      ),
    },
  });
</script>

{#snippet field(args: ComponentProps<typeof EngineerPicker>)}
  <Field {label}><EngineerPicker {...args} /></Field>
{/snippet}

<Story
  name="Creates an engineer without an account"
  template={field}
  play={async ({ args, canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.type(canvas.getByRole("combobox"), typed);
    await userEvent.click(canvas.getByRole("option", { name: de.createLabel({ query: typed }) }));
    await expect(await canvas.findByText(de.createHint)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: form.create }));

    await expect(args.quickCreate).toHaveBeenCalledWith({ name: typed });
    await expect(canvas.getByRole("button", { name: label })).toHaveTextContent(typed);
    await expect(hiddenValue(canvasElement, "soundEngineer")).toBe(createdId);
  }}
/>

<Story
  name="Offers the house engineer"
  template={field}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.click(canvas.getByRole("option", { name: de.houseEngineer }));

    await expect(hiddenValue(canvasElement, "soundEngineer")).toBe(houseEngineer);
  }}
/>

<Story
  name="Clears an assigned engineer"
  template={field}
  args={{ value: assigned.id }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByRole("button", { name: label })).toHaveTextContent(assigned.name);

    await userEvent.click(canvas.getByRole("button", { name: picker.clear }));

    await expect(hiddenValue(canvasElement, "soundEngineer")).toBe("");
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  template={field}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: label })).toHaveTextContent(en.placeholder);
  }}
/>
