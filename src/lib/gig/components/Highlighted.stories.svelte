<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Highlighted from "./Highlighted.svelte";

  const { Story } = defineMeta({
    title: "Gig/Highlighted",
    component: Highlighted,
    args: { text: "Club Rakete Leipzig", needle: "rakete" },
  });

  const marks = (root: HTMLElement) =>
    [...root.querySelectorAll("mark")].map((mark) => mark.textContent);
</script>

<Story
  name="MarksTheMatch"
  play={async ({ canvasElement }) => {
    await expect(marks(canvasElement)).toStrictEqual(["Rakete"]);
    await expect(canvasElement).toHaveTextContent("Club Rakete Leipzig");
  }}
/>

<Story
  name="NoSearch"
  args={{ needle: "" }}
  play={async ({ canvasElement }) => {
    await expect(marks(canvasElement)).toStrictEqual([]);
    await expect(canvasElement).toHaveTextContent("Club Rakete Leipzig");
  }}
/>
