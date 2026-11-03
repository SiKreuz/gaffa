<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Fact from "./Fact.svelte";
  import FactList from "./FactList.svelte";

  const { Story } = defineMeta({ title: "UI/FactList" });
</script>

<Story
  name="Default"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getAllByRole("term")).toHaveLength(3);
    await expect(canvas.getByText("Gage")).toBeVisible();
    await expect(canvas.getByText("800 €")).toBeVisible();
  }}
>
  <FactList>
    <Fact label="Gage">800 €</Fact>
    <Fact label="Deal">Festgage</Fact>
    <Fact label="Notizen" wide muted>Keine</Fact>
  </FactList>
</Story>

<Story
  name="TwoColumns"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Hotel")).toBeVisible();
  }}
>
  <FactList columns={2}>
    <Fact label="Unterkunft">Hotel</Fact>
    <Fact label="Zimmer">2</Fact>
  </FactList>
</Story>
