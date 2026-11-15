<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";

  import { asRole } from "#lib/testing/roles.js";

  import AddSectionChips from "./AddSectionChips.svelte";

  const de = getIntlayer("AddSectionChips", "de");
  const en = getIntlayer("AddSectionChips", "en");

  const { Story } = defineMeta({
    title: "Gig/AddSectionChips",
    component: AddSectionChips,
    args: { sections: ["setlist", "hospitality", "files"], onadd: fn() },
  });
</script>

<Story
  name="Addable"
  play={async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByText(`${de.add}:`)).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.setlist })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: de.hospitality }));
    await expect(args.onadd).toHaveBeenCalledWith("hospitality");
    await userEvent.click(canvas.getByRole("button", { name: de.files }));
    await expect(args.onadd).toHaveBeenLastCalledWith("files");
  }}
/>

<Story
  name="Nothing to add"
  args={{ sections: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button")).toBeNull();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button")).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(`${en.add}:`)).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.hospitality })).toBeVisible();
  }}
/>
