<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { Check, TriangleAlert } from "@lucide/svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Message from "./Message.svelte";

  const { Story } = defineMeta({ title: "UI/Message" });

  const danger = faker.lorem.sentence(3);
  const success = faker.lorem.sentence(4);
  const quiet = faker.lorem.sentence(5);
  const warning = faker.lorem.sentence(6);
</script>

<Story
  name="Danger"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(danger);
  }}
>
  <Message tone="danger">{danger}</Message>
</Story>

<Story
  name="Success"
  asChild
  play={async ({ canvas }) => {
    const status = canvas.getByRole("status");
    await expect(status).toHaveTextContent(success);
    await expect(status.querySelector("svg")?.getBoundingClientRect().width).toBe(16);
  }}
>
  <Message tone="success"><Check />{success}</Message>
</Story>

<Story
  name="Warning"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent(warning);
  }}
>
  <Message tone="warning"><TriangleAlert />{warning}</Message>
</Story>

<Story
  name="InsideALiveRegion"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getAllByRole("status")).toHaveLength(1);
    await expect(canvas.queryByRole("alert")).toBeNull();
  }}
>
  <span role="status">
    <Message tone="danger" live={false}>{quiet}</Message>
  </span>
</Story>
