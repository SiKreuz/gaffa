<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";

  import { setActionResult } from "#lib/testing/forms.js";

  import EngineerShareForm from "./EngineerShareForm.svelte";

  const de = getIntlayer("EngineerShareForm", "de");
  const en = getIntlayer("EngineerShareForm", "en");
  const name = faker.person.fullName();
  const error = faker.lorem.sentence();

  const { Story } = defineMeta({
    title: "Finance/EngineerShareForm",
    component: EngineerShareForm,
    args: { name, share: null, error: undefined, onsaved: fn() },
  });
</script>

<Story
  name="Saved"
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: String(de.label({ name })) }), "80");
    await userEvent.click(canvas.getByRole("button", { name: de.save }));

    await expect(args.onsaved).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="Refused"
  beforeEach={() => {
    setActionResult({ type: "failure", status: 400 });
  }}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.save }));

    await expect(args.onsaved).not.toHaveBeenCalled();
    await expect(canvas.getByRole("button", { name: de.save })).toBeEnabled();
  }}
/>

<Story
  name="Automatic"
  play={async ({ canvas }) => {
    const field = canvas.getByRole("textbox", { name: String(de.label({ name })) });

    await expect(field).toHaveValue("");
    await expect(field).toHaveAccessibleDescription(de.hint);
    await expect(canvas.getByRole("button", { name: de.save })).toBeVisible();
  }}
/>

<Story
  name="Fixed"
  args={{ share: 150.5 }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: String(de.label({ name })) })).toHaveValue(
      "150,5",
    );
  }}
/>

<Story
  name="Typing"
  play={async ({ canvas, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: String(de.label({ name })) });

    await userEvent.type(field, "80,25");

    await expect(field).toHaveAttribute("name", "engineerShare");
    await expect(field).toHaveValue("80,25");
  }}
/>

<Story
  name="Invalid"
  args={{ error }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("textbox", { name: String(de.label({ name })) }),
    ).toHaveAccessibleDescription(error);
  }}
/>

<Story
  name="English"
  args={{ share: 99 }}
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: String(en.label({ name })) })).toHaveValue(
      "99",
    );
    await expect(canvas.getByRole("button", { name: en.save })).toBeVisible();
  }}
/>
