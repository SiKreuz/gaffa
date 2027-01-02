<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import SaveFailed from "./SaveFailed.svelte";

  const reason = faker.lorem.sentence();
  const { Story } = defineMeta({
    title: "Components/SaveFailed",
    component: SaveFailed,
    args: { failure: { reason: null } },
  });
</script>

<Story
  name="NotSaved"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      getIntlayer("SaveFailed", "de").notSaved,
    );
  }}
/>

<Story
  name="Refused"
  args={{ failure: { reason } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(reason);
  }}
/>

<Story
  name="Nothing"
  args={{ failure: null }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("alert")).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      getIntlayer("SaveFailed", "en").notSaved,
    );
  }}
/>
