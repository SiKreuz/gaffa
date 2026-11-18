<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { submittedActions } from "#lib/testing/dom.js";

  import TakeSeat from "./TakeSeat.svelte";

  const de = getIntlayer("TakeSeat", "de");
  const en = getIntlayer("TakeSeat", "en");
  const named = (text: string) => new RegExp(`^${text}\\W*Bandbus$`, "u");

  const { Story } = defineMeta({
    title: "Travel/TakeSeat",
    component: TakeSeat,
    args: { carId: faker.string.uuid(), car: "Bandbus", choice: "join" },
  });
</script>

<Story
  name="Join"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const actions = submittedActions(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: named(de.join) }));
    await expect(actions).toStrictEqual(["?/takeSeat"]);
  }}
/>

<Story
  name="Switch"
  args={{ choice: "switch" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: named(de.switch) })).toBeEnabled();
  }}
/>

<Story
  name="Full"
  args={{ choice: "full" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: named(de.full) })).toBeDisabled();
  }}
/>

<Story
  name="Mine"
  args={{ choice: "mine" }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const actions = submittedActions(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent(de.mine);
    await userEvent.click(canvas.getByRole("button", { name: named(de.leave) }));
    await expect(actions).toStrictEqual(["?/leaveCar"]);
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: named(en.join) })).toBeVisible();
  }}
/>
