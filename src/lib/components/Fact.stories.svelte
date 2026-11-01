<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Fact from "./Fact.svelte";

  const { Story } = defineMeta({ title: "Components/Fact" });
</script>

<Story
  name="Default"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("term")).toHaveTextContent("Kapazität");
    await expect(canvas.getByRole("definition")).toHaveTextContent("350");
  }}
>
  <dl class="grid gap-4 sm:grid-cols-2">
    <Fact label="Kapazität">350</Fact>
  </dl>
</Story>

<Story
  name="Muted"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("definition")).toHaveTextContent("4");
  }}
>
  <dl class="grid gap-4 sm:grid-cols-2">
    <Fact label="Personen" muted>4</Fact>
  </dl>
</Story>
