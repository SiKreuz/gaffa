<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { submittedActions } from "#lib/testing/dom.js";
  import { fakeId } from "#lib/testing/ids.js";

  import SleepHere from "./SleepHere.svelte";

  const lodgingId = fakeId("lodging");
  const spot = faker.lorem.word();
  const de = getIntlayer("SleepHere", "de");
  const en = getIntlayer("SleepHere", "en");
  const named = (text: string) => new RegExp(`^${text}\\W*${spot}$`, "u");

  const { Story } = defineMeta({
    title: "Hospitality/SleepHere",
    component: SleepHere,
    args: { lodgingId, spot, choice: "join" },
  });
</script>

<Story
  name="Join"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const actions = submittedActions(canvasElement);
    const button = canvas.getByRole("button", { name: named(de.join) });
    await expect(canvasElement.querySelector("input[name=lodgingId]")).toHaveValue(lodgingId);

    await userEvent.click(button);

    await expect(actions).toStrictEqual(["?/sleepHere"]);
    await expect(canvas.getByRole("status")).toBeEmptyDOMElement();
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
    await expect(canvas.queryByRole("button")).toBeNull();
  }}
/>

<Story
  name="Mine"
  args={{ choice: "mine" }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const actions = submittedActions(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent(de.mine);
    await expect(canvas.getAllByText(de.mine)).toHaveLength(1);
    await expect(canvas.getAllByRole("button")).toHaveLength(1);

    await userEvent.click(canvas.getByRole("button", { name: named(de.leave) }));

    await expect(actions).toStrictEqual(["?/leaveLodging"]);
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: named(en.join) })).toBeVisible();
  }}
/>
