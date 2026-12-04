<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import Field from "@gaffa/ui/Field.svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";
  import type { ComponentProps } from "svelte";

  import { hiddenValue } from "#lib/testing/dom.js";
  import { fakeId } from "#lib/testing/ids.js";

  import TourPicker from "./TourPicker.svelte";

  const de = getIntlayer("TourPicker", "de");
  const en = getIntlayer("TourPicker", "en");
  const form = getIntlayer("QuickCreateForm", "de");
  const picker = getIntlayer("EntityPicker", "de");
  const label = faker.lorem.words(2);
  const tours = faker.helpers
    .uniqueArray(faker.music.songName, 2)
    .map((name) => ({ id: fakeId("tour"), name }));
  const typed = faker.lorem.words(2);

  const { Story } = defineMeta({
    title: "Tour/TourPicker",
    component: TourPicker,
    args: {
      tours,
      name: "tourId",
      quickCreate: fn(() =>
        Promise.resolve({
          ok: true as const,
          created: { id: fakeId("tour"), name: typed, city: "" },
        }),
      ),
    },
  });
</script>

{#snippet field(args: ComponentProps<typeof TourPicker>)}
  <Field {label}><TourPicker {...args} /></Field>
{/snippet}

<Story
  name="No tour"
  template={field}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("button", { name: label })).toHaveTextContent(de.placeholder);
    await expect(hiddenValue(canvasElement, "tourId")).toBe("");
  }}
/>

<Story
  name="Leaves a tour"
  args={{ value: tours[0]?.id }}
  template={field}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: picker.clear }));

    await expect(hiddenValue(canvasElement, "tourId")).toBe("");
  }}
/>

<Story
  name="Creates a tour by name"
  template={field}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.type(canvas.getByRole("combobox"), `${typed}{Enter}`);
    await expect(await canvas.findByText(de.createTitle)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: form.create }));

    await expect(args.quickCreate).toHaveBeenCalledWith({ name: typed });
    await expect(canvas.getByRole("button", { name: label })).toHaveTextContent(typed);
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
