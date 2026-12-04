<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import Field from "@gaffa/ui/Field.svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";
  import type { ComponentProps } from "svelte";

  import { buildAct } from "#lib/testing/actFixtures.js";
  import { fakeId } from "#lib/testing/ids.js";

  import ActPicker from "./ActPicker.svelte";

  const de = getIntlayer("ActPicker", "de");
  const en = getIntlayer("ActPicker", "en");
  const form = getIntlayer("QuickCreateForm", "de");
  const label = faker.lorem.words(2);
  const acts = [buildAct(), buildAct()];
  const typed = faker.music.artist();
  const city = faker.location.city();
  const link = faker.internet.url();

  const { Story } = defineMeta({
    title: "Act/ActPicker",
    component: ActPicker,
    args: {
      acts,
      name: "actId",
      quickCreate: fn(() =>
        Promise.resolve({
          ok: true as const,
          created: { id: fakeId("act"), name: typed, city },
        }),
      ),
    },
  });
</script>

{#snippet field(args: ComponentProps<typeof ActPicker>)}
  <Field {label}><ActPicker {...args} /></Field>
{/snippet}

<Story
  name="Creates a band with city and link"
  template={field}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.type(canvas.getByRole("combobox"), typed);
    await userEvent.click(canvas.getByRole("option", { name: de.createLabel({ query: typed }) }));
    await expect(await canvas.findByText(de.createTitle)).toBeVisible();
    await userEvent.type(canvas.getByRole("textbox", { name: de.city }), city);
    await userEvent.type(canvas.getByRole("textbox", { name: de.link }), link);
    await userEvent.click(canvas.getByRole("button", { name: form.create }));

    await expect(args.quickCreate).toHaveBeenCalledWith({ name: typed, city, link });
    await expect(canvas.getByRole("button", { name: label })).toHaveTextContent(typed);
  }}
/>

<Story
  name="Named without a field"
  args={{ label, value: acts[0]?.id }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: new RegExp(`^${label}`, "u") })).toBeVisible();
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
