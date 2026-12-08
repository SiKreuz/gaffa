<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, within } from "storybook/test";
  import { flushSync } from "svelte";
  import { assert } from "vitest";
  import { userEvent as browserUserEvent } from "vitest/browser";

  import Button from "./Button.svelte";
  import type { DialogVariants } from "./dialog.js";
  import Dialog from "./Dialog.svelte";

  let open = $state(false);
  let mounted = $state(true);

  const { Story } = defineMeta({
    title: "UI/Dialog",
    beforeEach: () => {
      open = false;
      mounted = true;
    },
  });

  const trigger = faker.lorem.words(1);
  const cancel = faker.lorem.words(2);
  const title = faker.lorem.sentence(3);
  const body = faker.lorem.sentence(6);
  const fileLabel = faker.lorem.words(2);
  const noteLabel = faker.lorem.words(2);
  const sendLabel = faker.lorem.words(2);
  const menuLabel = faker.lorem.words(2);

  function widthOf(element: HTMLElement) {
    return element.getBoundingClientRect().width;
  }

  function closeEventOf(dialog: HTMLElement) {
    const { promise, resolve } = Promise.withResolvers<Event>();
    dialog.addEventListener("close", resolve, { once: true });
    return promise;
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

{#snippet withNote()}
  <Button onclick={() => (open = true)}>{trigger}</Button>
  <Dialog bind:open {title}>
    <label class="flex flex-col gap-1 text-sm">{noteLabel} <input class="border" /></label>
    {#snippet actions()}
      <Button onclick={() => (open = false)}>{cancel}</Button>
    {/snippet}
  </Dialog>
{/snippet}

{#snippet failingSave()}
  <Button onclick={() => (open = true)}>{trigger}</Button>
  <Dialog bind:open {title}>
    <form class="flex flex-col gap-2" onsubmit={(event) => event.preventDefault()}>
      <label class="flex flex-col gap-1 text-sm">{noteLabel} <input class="border" /></label>
      <Button type="submit">{sendLabel}</Button>
    </form>
  </Dialog>
{/snippet}

{#snippet withMenu()}
  <Button onclick={() => (open = true)}>{trigger}</Button>
  <Dialog bind:open {title}>
    <div popover="manual" id="dialog-menu" role="group" aria-label={menuLabel}>{body}</div>
    {#snippet actions()}
      <Button onclick={() => (open = false)}>{cancel}</Button>
    {/snippet}
  </Dialog>
{/snippet}

{#snippet remounted()}
  {#if mounted}
    <Dialog bind:open {title}>
      <p class="text-sm text-muted">{body}</p>
    </Dialog>
  {/if}
{/snippet}

{#snippet withFileInput()}
  <Dialog bind:open {title}>
    <p class="text-sm text-muted">{body}</p>
    <label class="text-sm">{fileLabel} <input type="file" /></label>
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
  name="ReopenedBeforeTheCloseEvent"
  {template}
  play={async ({ canvas, userEvent }) => {
    const triggerButton = canvas.getByRole("button", { name: trigger });
    await userEvent.click(triggerButton);
    const dialog = canvas.getByRole("dialog");
    const closed = closeEventOf(dialog);
    within(dialog).getByRole("button", { name: cancel }).click();
    flushSync();
    triggerButton.click();
    flushSync();
    await closed;
    flushSync();
    await expect(dialog).toBeVisible();
  }}
/>

<Story
  name="ReopenedBeforeTheCloseEventOfACloseRequest"
  {template}
  play={async ({ canvas, userEvent }) => {
    const triggerButton = canvas.getByRole("button", { name: trigger });
    await userEvent.click(triggerButton);
    const dialog = canvas.getByRole("dialog");
    assert(dialog instanceof HTMLDialogElement);
    const closed = closeEventOf(dialog);
    dialog.requestClose();
    flushSync();
    triggerButton.click();
    flushSync();
    await closed;
    flushSync();
    await expect(dialog).toBeVisible();
  }}
/>

<Story
  name="FilePickerDismissed"
  template={withFileInput}
  play={async ({ canvas }) => {
    open = true;
    flushSync();
    const dialog = canvas.getByRole("dialog");
    canvas.getByLabelText(fileLabel).dispatchEvent(new Event("cancel", { bubbles: true }));
    flushSync();
    await expect(dialog).toBeVisible();
    await expect(within(dialog).getByText(body)).toBeVisible();
  }}
/>

<Story
  name="RemountedBeforeTheCloseEvent"
  template={remounted}
  play={async ({ canvas }) => {
    open = true;
    flushSync();
    const removed = canvas.getByRole("dialog");
    assert(removed instanceof HTMLDialogElement);
    const closed = closeEventOf(removed);
    removed.requestClose();
    mounted = false;
    flushSync();
    open = true;
    mounted = true;
    flushSync();
    await closed;
    flushSync();
    await expect(canvas.getByRole("dialog")).toBeVisible();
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
  name="KeepsTypedInputOnBackdropAndEscape"
  template={withNote}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: trigger }));
    const dialog = canvas.getByRole("dialog");
    await browserUserEvent.type(within(dialog).getByLabelText(noteLabel), body);
    await userEvent.click(dialog);
    await browserUserEvent.keyboard("{Escape}");
    await browserUserEvent.keyboard("{Escape}");

    await expect(dialog).toBeVisible();
    await expect(within(dialog).getByLabelText(noteLabel)).toHaveValue(body);
    await userEvent.click(within(dialog).getByRole("button", { name: cancel }));
    await expect(dialog).not.toBeVisible();
  }}
/>

<Story
  name="BackdropClosesAgainAfterReopening"
  template={withNote}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: trigger }));
    const dialog = canvas.getByRole("dialog");
    await browserUserEvent.type(within(dialog).getByLabelText(noteLabel), body);
    await userEvent.click(within(dialog).getByRole("button", { name: cancel }));
    await userEvent.click(canvas.getByRole("button", { name: trigger }));
    await userEvent.click(dialog);

    await expect(dialog).not.toBeVisible();
  }}
/>

<Story
  name="KeepsInputAfterAFailedSave"
  template={failingSave}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: trigger }));
    const dialog = canvas.getByRole("dialog");
    await browserUserEvent.type(within(dialog).getByLabelText(noteLabel), body);
    await userEvent.click(within(dialog).getByRole("button", { name: sendLabel }));
    await userEvent.click(dialog);

    await expect(dialog).toBeVisible();
  }}
/>

<Story
  name="ClosingHidesPopoversInside"
  template={withMenu}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: trigger }));
    const dialog = canvas.getByRole("dialog");
    const menu = dialog.querySelector("#dialog-menu");
    assert(menu instanceof HTMLElement);
    menu.showPopover();
    await expect(within(dialog).getByRole("group", { name: menuLabel })).toBeVisible();
    await userEvent.click(within(dialog).getByRole("button", { name: cancel }));

    await expect(menu).not.toBeVisible();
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
