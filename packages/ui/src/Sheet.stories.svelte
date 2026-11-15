<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, waitFor, within } from "storybook/test";
  import { userEvent as browserUserEvent } from "vitest/browser";

  import Button from "./Button.svelte";
  import Sheet from "./Sheet.svelte";

  let open = $state(false);

  const { Story } = defineMeta({
    title: "UI/Sheet",
    beforeEach: () => {
      open = false;
    },
  });

  const trigger = faker.lorem.words(1);
  const closeLabel = faker.lorem.words(2);
  const title = faker.lorem.sentence(3);
  const body = faker.lorem.sentence(6);
</script>

{#snippet template()}
  <Button onclick={() => (open = true)}>{trigger}</Button>
  <Sheet bind:open {title} {closeLabel}>
    <p class="text-sm text-muted">{body}</p>
  </Sheet>
{/snippet}

<Story
  name="Opened"
  {template}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: trigger }));
    const sheet = canvas.getByRole("dialog", { name: title });
    await expect(sheet).toBeVisible();
    await expect(within(sheet).getByText(body)).toBeVisible();
  }}
/>

<Story
  name="ClosedByButton"
  {template}
  play={async ({ canvas, userEvent }) => {
    const triggerButton = canvas.getByRole("button", { name: trigger });
    await userEvent.click(triggerButton);
    const sheet = canvas.getByRole("dialog");
    await userEvent.click(within(sheet).getByRole("button", { name: closeLabel }));
    await expect(sheet).not.toBeVisible();
    await expect(triggerButton).toHaveFocus();
  }}
/>

<Story
  name="Escaped"
  {template}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: trigger }));
    const sheet = canvas.getByRole("dialog");
    await browserUserEvent.keyboard("{Escape}");
    await expect(sheet).not.toBeVisible();
  }}
/>

<Story
  name="BackdropClicked"
  {template}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: trigger }));
    const sheet = canvas.getByRole("dialog");
    sheet.click();
    await waitFor(() => expect(sheet).not.toBeVisible());
  }}
/>
