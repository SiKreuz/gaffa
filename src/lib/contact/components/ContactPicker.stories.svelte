<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import Field from "@gaffa/ui/Field.svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";
  import type { ComponentProps } from "svelte";

  import { buildContact } from "#lib/testing/fixtures.js";
  import { fakeId } from "#lib/testing/ids.js";

  import ContactPicker from "./ContactPicker.svelte";

  const de = getIntlayer("ContactPicker", "de");
  const en = getIntlayer("ContactPicker", "en");
  const form = getIntlayer("QuickCreateForm", "de");
  const enums = getIntlayer("enums", "de");
  const label = faker.lorem.words(2);
  const booker = buildContact({ roles: ["booker"] });
  const typed = faker.person.fullName();
  const phone = faker.phone.number();
  const email = faker.internet.email();

  const { Story } = defineMeta({
    title: "Contact/ContactPicker",
    component: ContactPicker,
    args: {
      contacts: [booker, buildContact()],
      name: "contactId",
      quickCreate: fn(() =>
        Promise.resolve({
          ok: true as const,
          created: { id: fakeId("contact"), name: typed, city: email },
        }),
      ),
    },
  });
</script>

{#snippet field(args: ComponentProps<typeof ContactPicker>)}
  <Field {label}><ContactPicker {...args} /></Field>
{/snippet}

<Story
  name="Shows the roles next to the name"
  template={field}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));

    await expect(
      canvas.getByRole("option", { name: new RegExp(RegExp.escape(booker.name), "u") }),
    ).toHaveTextContent(enums.contactRole.booker);
  }}
/>

<Story
  name="Creates a contact with phone and email"
  template={field}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.type(canvas.getByRole("combobox"), typed);
    await userEvent.click(canvas.getByRole("option", { name: de.createLabel({ query: typed }) }));
    await userEvent.type(await canvas.findByRole("textbox", { name: de.phone }), phone);
    await userEvent.type(canvas.getByRole("textbox", { name: de.email }), email);
    await userEvent.click(canvas.getByRole("button", { name: form.create }));

    await expect(args.quickCreate).toHaveBeenCalledWith({ name: typed, phone, email });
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
