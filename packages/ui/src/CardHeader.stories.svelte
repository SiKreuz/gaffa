<script module lang="ts">
  import { Settings } from "@lucide/svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Button from "./Button.svelte";
  import Card from "./Card.svelte";
  import CardBody from "./CardBody.svelte";
  import CardHeader from "./CardHeader.svelte";

  const { Story } = defineMeta({ title: "UI/CardHeader" });
</script>

<Story
  name="Default"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 2, name: "Band" })).toBeVisible();
    await expect(canvas.getByText("Größe und Spritpreise")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Hinzufügen" })).toBeVisible();
  }}
>
  <Card as="section">
    <CardHeader title="Band" icon={Settings} description="Größe und Spritpreise">
      {#snippet actions()}
        <Button size="sm">Hinzufügen</Button>
      {/snippet}
    </CardHeader>
    <CardBody>Vier Leute, zwei Autos.</CardBody>
  </Card>
</Story>

<Story
  name="WithoutDivider"
  asChild
  play={async ({ canvas }) => {
    const body = canvas.getByText("Vier Leute, zwei Autos.");
    await expect(getComputedStyle(body).paddingTop).toBe("0px");
  }}
>
  <Card as="section">
    <CardHeader title="Band" icon={Settings} divider={false} />
    <CardBody>Vier Leute, zwei Autos.</CardBody>
  </Card>
</Story>
