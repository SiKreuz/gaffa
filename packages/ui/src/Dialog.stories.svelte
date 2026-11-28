<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, within } from "storybook/test";
  import { userEvent as browserUserEvent } from "vitest/browser";

  import Button from "./Button.svelte";
  import type { DialogVariants } from "./dialog.js";
  import Dialog from "./Dialog.svelte";

  let open = $state(false);

  const { Story } = defineMeta({
    title: "UI/Dialog",
    beforeEach: () => {
      open = false;
    },
  });

  const trigger = faker.lorem.words(1);
  const cancel = faker.lorem.words(2);
  const title = faker.lorem.sentence(3);
  const body = faker.lorem.sentence(6);

  function widthOf(element: HTMLElement) {
    return element.getBoundingClientRect().width;
  }
</script>

{#snippet template(args: { size?: DialogVariants["size"] })}
  <Button onclick={() => (open = true)}>{trigger}</Button>
  <Dialog bind:open {title} size={args.size}>
    <p class="text-sm text-muted">{body}</p>
    {#snippet actions()}
      <Button onclick={() => (open = false)}>{cancel}</Button>
    {/snippet}
  </Dialog>
{/snippet}

<Story
  name="Opened"
  {template}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: trigger }));
    const dialog = canvas.getByRole("dialog", { name: title });
    await expect(dialog).toBeVisible();
    await expect(within(dialog).getByText(body)).toBeVisible();
  }}
/>

<Story
  name="ClosedByAction"
  {template}
  play={async ({ canvas, userEvent }) => {
    const triggerButton = canvas.getByRole("button", { name: trigger });
    await userEvent.click(triggerButton);
    const dialog = canvas.getByRole("dialog");
    await userEvent.click(within(dialog).getByRole("button", { name: cancel }));
    await expect(dialog).not.toBeVisible();
    await expect(triggerButton).toHaveFocus();
  }}
/>

<Story
  name="Escaped"
  {template}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: trigger }));
    const dialog = canvas.getByRole("dialog");
    await browserUserEvent.keyboard("{Escape}");
    await expect(dialog).not.toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: trigger }));
    await expect(dialog).toBeVisible();
  }}
/>

<Story
  name="BackdropClicked"
  {template}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: trigger }));
    const dialog = canvas.getByRole("dialog");
    await userEvent.click(dialog);
    await expect(dialog).not.toBeVisible();
  }}
/>

<Story
  name="Large"
  {template}
  args={{ size: "lg" }}
  globals={{ viewport: { value: "tablet" } }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: trigger }));
    await expect(widthOf(canvas.getByRole("dialog"))).toBe(672);
  }}
/>

<Story
  name="Medium"
  {template}
  args={{ size: "md" }}
  globals={{ viewport: { value: "tablet" } }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: trigger }));
    await expect(widthOf(canvas.getByRole("dialog"))).toBe(448);
  }}
/>

<Story
  name="Small by default"
  {template}
  globals={{ viewport: { value: "tablet" } }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: trigger }));
    await expect(widthOf(canvas.getByRole("dialog"))).toBe(384);
  }}
/>

<Story
  name="Large on a phone"
  {template}
  args={{ size: "lg" }}
  globals={{ viewport: { value: "mobile2" } }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: trigger }));
    const viewport = canvasElement.ownerDocument.documentElement.clientWidth;
    await expect(widthOf(canvas.getByRole("dialog"))).toBeLessThan(viewport);
    await expect(widthOf(canvas.getByRole("dialog"))).toBeGreaterThan(viewport - 64);
  }}
/>
