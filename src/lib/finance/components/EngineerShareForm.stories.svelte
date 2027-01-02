<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";

  import { hiddenValue } from "#lib/testing/dom.js";
  import { setActionResult } from "#lib/testing/forms.js";
  import { fakeId } from "#lib/testing/ids.js";

  import EngineerShareForm from "./EngineerShareForm.svelte";

  const de = getIntlayer("EngineerShareForm", "de");
  const en = getIntlayer("EngineerShareForm", "en");
  const id = fakeId("user");
  const name = faker.person.fullName();
  const error = faker.lorem.sentence();
  const named = (text: string) => new RegExp(`^${text}\\W*${name}$`, "u");

  const { Story } = defineMeta({
    title: "Finance/EngineerShareForm",
    component: EngineerShareForm,
    args: { id, name, share: null, error: undefined, onanswered: fn(), onsaved: fn() },
  });
</script>

<Story
  name="Saved"
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: String(de.label({ name })) }), "80");
    await userEvent.click(canvas.getByRole("button", { name: named(de.save) }));

    await expect(args.onsaved).toHaveBeenCalledOnce();
    await expect(args.onanswered).toHaveBeenCalledExactlyOnceWith(undefined);
  }}
/>

<Story
  name="Refused"
  beforeEach={() => {
    setActionResult({
      type: "failure",
      status: 400,
      data: { errors: { engineerShare: error } },
    });
  }}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: named(de.save) }));

    await expect(args.onanswered).toHaveBeenCalledExactlyOnceWith(error);
    await expect(args.onsaved).not.toHaveBeenCalled();
    await expect(canvas.getByRole("button", { name: named(de.save) })).toBeEnabled();
  }}
/>

<Story
  name="Automatic"
  play={async ({ canvas }) => {
    const field = canvas.getByRole("textbox", { name: String(de.label({ name })) });

    await expect(field).toHaveValue("");
    await expect(field).toHaveAccessibleDescription(de.hint);
    await expect(canvas.getByRole("button", { name: named(de.save) })).toBeVisible();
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
  play={async ({ canvas, canvasElement, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: String(de.label({ name })) });

    await userEvent.type(field, "80,25");

    await expect(field).toHaveAttribute("name", "engineerShare");
    await expect(field).toHaveValue("80,25");
    await expect(hiddenValue(canvasElement, "engineerId")).toBe(id);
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
    await expect(canvas.getByRole("button", { name: named(en.save) })).toBeVisible();
  }}
/>
