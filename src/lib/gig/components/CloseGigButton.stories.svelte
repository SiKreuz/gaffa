<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { setActionResult } from "#lib/testing/forms.js";

  import CloseGigButton from "./CloseGigButton.svelte";

  const de = getIntlayer("CloseGigButton", "de");
  const en = getIntlayer("CloseGigButton", "en");

  const { Story } = defineMeta({
    title: "Gig/CloseGigButton",
    component: CloseGigButton,
    args: { kind: "decline" },
  });
</script>

<Story
  name="Decline"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.decline.trigger }));
    const dialog = canvas.getByRole("dialog", { name: de.decline.question });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveTextContent(de.decline.hint);
    const reason = canvas.getByRole("textbox", { name: de.reason });
    await userEvent.type(reason, "Urlaub");
    const submit = canvas.getByRole("button", { name: de.decline.submit });
    await expect(dialog.querySelector("form")).toHaveAttribute("action", "?/decline");
    await userEvent.click(submit);
    await expect(dialog).not.toBeVisible();
  }}
/>

<Story
  name="Failed"
  beforeEach={() => {
    setActionResult({ type: "failure", status: 400 });
  }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.decline.trigger }));
    const dialog = canvas.getByRole("dialog", { name: de.decline.question });
    await userEvent.click(canvas.getByRole("button", { name: de.decline.submit }));
    await expect(dialog).not.toBeVisible();
  }}
/>

<Story
  name="Emphasised"
  args={{ emphasis: true }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.decline.submit }));
    await expect(canvas.getByRole("dialog", { name: de.decline.question })).toBeVisible();
  }}
/>

<Story
  name="Cancel"
  args={{ kind: "cancel" }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.cancel.trigger }));
    const dialog = canvas.getByRole("dialog", { name: de.cancel.question });
    await expect(dialog).toHaveTextContent(de.cancel.hint);
    await userEvent.click(canvas.getByRole("button", { name: de.back }));
    await expect(dialog).not.toBeVisible();
  }}
/>

<Story
  name="English"
  args={{ kind: "cancel" }}
  globals={{ locale: "en" }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: en.cancel.trigger }));
    await expect(canvas.getByRole("dialog", { name: en.cancel.question })).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: en.reason })).toBeVisible();
  }}
/>

<Story
  name="NotSavedKeepsTheReason"
  beforeEach={() => {
    setActionResult({ type: "error", error: { status: 500, message: faker.lorem.sentence() } });
  }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.decline.trigger }));
    const reason = canvas.getByRole("textbox", { name: de.reason });
    const text = faker.lorem.sentence();
    await userEvent.type(reason, text);
    await userEvent.click(canvas.getByRole("button", { name: de.decline.submit }));
    await expect(await canvas.findByText(getIntlayer("SaveFailed", "de").notSaved)).toBeVisible();
    await expect(reason).toBeVisible();
    await expect(reason).toHaveValue(text);
    await userEvent.click(canvas.getByRole("button", { name: de.back }));
    await userEvent.click(canvas.getByRole("button", { name: de.decline.trigger }));
    await expect(canvas.queryByText(getIntlayer("SaveFailed", "de").notSaved)).toBeNull();
  }}
/>
