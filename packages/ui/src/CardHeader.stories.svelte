<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import { Settings } from "@lucide/svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Button from "./Button.svelte";
  import Card from "./Card.svelte";
  import CardBody from "./CardBody.svelte";
  import CardHeader from "./CardHeader.svelte";

  const { Story } = defineMeta({ title: "UI/CardHeader" });

  const title = faker.lorem.words(1);
  const description = faker.lorem.words(2);
  const action = faker.lorem.words(3);
  const body = faker.lorem.sentence();
  const longTitle = faker.lorem.word({ length: { min: 12, max: 14 } });
  const longActions = faker.lorem.sentence(8);
</script>

<Story
  name="Default"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 2, name: title })).toBeVisible();
    await expect(canvas.getByText(description)).toBeVisible();
    await expect(canvas.getByRole("button", { name: action })).toBeVisible();
  }}
>
  <Card as="section">
    <CardHeader {title} icon={Settings} {description}>
      {#snippet actions()}
        <Button size="sm">{action}</Button>
      {/snippet}
    </CardHeader>
    <CardBody>{body}</CardBody>
  </Card>
</Story>

<Story
  name="WithoutDivider"
  asChild
  play={async ({ canvas }) => {
    const bodyElement = canvas.getByText(body);
    await expect(getComputedStyle(bodyElement).paddingTop).toBe("0px");
  }}
>
  <Card as="section">
    <CardHeader {title} icon={Settings} divider={false} />
    <CardBody>{body}</CardBody>
  </Card>
</Story>

<Story
  name="ActionsDoNotCoverTheTitle"
  asChild
  play={async ({ canvas }) => {
    const heading = canvas.getByRole("heading", { name: longTitle });
    await expect(heading.scrollWidth).toBeLessThanOrEqual(heading.clientWidth);
  }}
>
  <Card as="section" class="w-72">
    <CardHeader title={longTitle} icon={Settings}>
      {#snippet actions()}
        <span class="text-sm">{longActions}</span>
      {/snippet}
    </CardHeader>
  </Card>
</Story>
