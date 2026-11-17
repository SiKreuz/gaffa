<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";

  import { asRole } from "#lib/testing/roles.js";

  import EmptySection from "./EmptySection.svelte";

  const de = getIntlayer("EmptySection", "de");
  const en = getIntlayer("EmptySection", "en");
  const title = getIntlayer("gig", "de").accommodation;

  const { Story } = defineMeta({
    title: "Gig/EmptySection",
    component: EmptySection,
    args: { id: "accommodation", title, onadd: fn() },
  });
</script>

<Story
  name="Addable"
  play={async ({ args, canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByRole("heading", { level: 3, name: title })).toBeVisible();
    await expect(canvas.getByText(de.empty)).toBeVisible();
    await expect(canvasElement.querySelector("#accommodation")).not.toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: de.addTitle({ title }) }));
    await expect(args.onadd).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.empty)).toBeVisible();
    await expect(canvas.queryByRole("button")).toBeNull();
  }}
/>

<Story
  name="AddableByViewer"
  args={{ editable: true }}
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: de.addTitle({ title }) })).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.empty)).toBeVisible();
  }}
/>
