<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import Field from "@gaffa/ui/Field.svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fireEvent, fn } from "storybook/test";
  import type { ComponentProps } from "svelte";

  import { buildFestivalSummary } from "#lib/testing/festivalFixtures.js";
  import { fakeId } from "#lib/testing/ids.js";

  import FestivalPicker from "./FestivalPicker.svelte";

  const de = getIntlayer("FestivalPicker", "de");
  const en = getIntlayer("FestivalPicker", "en");
  const form = getIntlayer("QuickCreateForm", "de");
  const label = faker.lorem.words(2);
  const waldrock = buildFestivalSummary({
    name: "Waldrock",
    startDate: "2027-06-11",
    endDate: "2027-06-13",
    city: "Lauterbach",
  });
  const typed = "Sommerklang";

  const { Story } = defineMeta({
    title: "Festival/FestivalPicker",
    component: FestivalPicker,
    args: {
      festivals: [waldrock],
      name: "festivalId",
      quickCreate: fn(() =>
        Promise.resolve({
          ok: true as const,
          created: { id: fakeId("festival"), name: `${typed} 2027`, city: "" },
        }),
      ),
    },
  });
</script>

{#snippet field(args: ComponentProps<typeof FestivalPicker>)}
  <Field {label}><FestivalPicker {...args} /></Field>
{/snippet}

<Story
  name="Shows the year, days and city"
  template={field}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));

    const option = canvas.getByRole("option", { name: /Waldrock 2027/u });
    await expect(option).toHaveTextContent("11.–13.06. · Lauterbach");
  }}
/>

<Story
  name="Creates a festival with its days"
  template={field}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.type(canvas.getByRole("combobox"), typed);
    await userEvent.click(canvas.getByRole("option", { name: de.createLabel({ query: typed }) }));
    const start = await canvas.findByLabelText(de.startDate);
    await fireEvent.input(start, { target: { value: "2027-07-23" } });
    await fireEvent.input(canvas.getByLabelText(de.endDate), { target: { value: "2027-07-24" } });
    await userEvent.click(canvas.getByRole("button", { name: form.create }));

    await expect(args.quickCreate).toHaveBeenCalledWith({
      name: typed,
      startDate: "2027-07-23",
      endDate: "2027-07-24",
    });
    await expect(canvas.getByRole("button", { name: label })).toHaveTextContent(`${typed} 2027`);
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
