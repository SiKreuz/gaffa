<script module lang="ts">
  import { Car, CarZap } from "@lucide/svelte";
  import { defineMeta } from "@storybook/sveltekit";
  import { expect } from "storybook/test";
  import { mount, unmount } from "svelte";

  import CarIcon from "./CarIcon.svelte";

  const { Story } = defineMeta({
    title: "Travel/CarIcon",
    component: CarIcon,
  });

  function drawing(element: HTMLElement): string | undefined {
    return element.querySelector("svg")?.innerHTML;
  }

  async function expectIcon(canvasElement: HTMLElement, icon: typeof Car): Promise<void> {
    const target = document.createElement("div");
    const original = mount(icon, { target });
    const expected = drawing(target);
    await unmount(original);
    await expect(expected).toBeTruthy();
    await expect(drawing(canvasElement)).toBe(expected);
  }
</script>

<Story
  name="Electric"
  args={{ fuel: "electric" }}
  play={async ({ canvasElement }) => {
    await expectIcon(canvasElement, CarZap);
  }}
/>

<Story
  name="Diesel"
  args={{ fuel: "diesel" }}
  play={async ({ canvasElement }) => {
    await expectIcon(canvasElement, Car);
  }}
/>

<Story
  name="Petrol"
  args={{ fuel: "petrol" }}
  play={async ({ canvasElement }) => {
    await expectIcon(canvasElement, Car);
  }}
/>
