<script module lang="ts">
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, waitFor } from "storybook/test";

  import { holdActions, setActionResult } from "#lib/testing/forms.js";
  import { fakeId } from "#lib/testing/ids.js";

  import CrewDropOut from "./CrewDropOut.svelte";

  const de = getIntlayer("CrewDropOut", "de");
  const en = getIntlayer("CrewDropOut", "en");

  const { Story } = defineMeta({
    title: "Gig/CrewDropOut",
    component: CrewDropOut,
    args: { gigId: fakeId("gig"), answer: null },
    beforeEach: () => {
      setActionResult();
    },
  });
</script>

<Story
  name="Says they can't"
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("region", { name: de.assigned })).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: de.dropOut }));

    await expect(canvas.getByRole("heading", { name: de.out })).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.takeBack })).toHaveValue("yes");
  }}
/>

<Story
  name="A double click drops out only once"
  play={async ({ canvas, userEvent }) => {
    const { sent, release } = holdActions();

    await userEvent.dblClick(canvas.getByRole("button", { name: de.dropOut }));
    release();

    await waitFor(() => expect(sent.map((form) => form.get("answer"))).toEqual(["no"]));
    await expect(canvas.getByRole("heading", { name: de.out })).toBeVisible();
  }}
/>

<Story
  name="Takes it back"
  args={{ answer: "no" }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByText(de.outHint)).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: de.takeBack }));

    await expect(canvas.getByRole("heading", { name: de.assigned })).toBeVisible();
  }}
/>

<Story
  name="English on a phone"
  args={{ answer: "no" }}
  globals={{ locale: "en", viewport: { value: "mobile1" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.outHint)).toBeVisible();
  }}
/>
