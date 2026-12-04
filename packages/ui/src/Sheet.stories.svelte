<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, waitFor, within } from "storybook/test";
  import { flushSync } from "svelte";
  import { assert } from "vitest";
  import { userEvent as browserUserEvent } from "vitest/browser";

  import Button from "./Button.svelte";
  import Sheet from "./Sheet.svelte";

  let open = $state(false);
  let mounted = $state(true);

  const { Story } = defineMeta({
    title: "UI/Sheet",
    beforeEach: () => {
      open = false;
      mounted = true;
    },
  });

  const trigger = faker.lorem.words(1);
  const closeLabel = faker.lorem.words(2);
  const title = faker.lorem.sentence(3);
  const body = faker.lorem.sentence(6);
  const fileLabel = faker.lorem.words(2);

  function closeEventOf(sheet: HTMLElement) {
    const { promise, resolve } = Promise.withResolvers<Event>();
    sheet.addEventListener("close", resolve, { once: true });
    return promise;
  }
</script>

{#snippet template()}
  <Button onclick={() => (open = true)}>{trigger}</Button>
  <Sheet bind:open {title} {closeLabel}>
    <p class="text-sm text-muted">{body}</p>
  </Sheet>
{/snippet}

{#snippet remounted()}
  {#if mounted}
    <Sheet bind:open {title} {closeLabel}>
      <p class="text-sm text-muted">{body}</p>
    </Sheet>
  {/if}
{/snippet}

{#snippet withFileInput()}
  <Sheet bind:open {title} {closeLabel}>
    <p class="text-sm text-muted">{body}</p>
    <label class="text-sm">{fileLabel} <input type="file" /></label>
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
  name="ReopenedBeforeTheCloseEvent"
  {template}
  play={async ({ canvas, userEvent }) => {
    const triggerButton = canvas.getByRole("button", { name: trigger });
    await userEvent.click(triggerButton);
    const sheet = canvas.getByRole("dialog");
    const closed = closeEventOf(sheet);
    within(sheet).getByRole("button", { name: closeLabel }).click();
    flushSync();
    triggerButton.click();
    flushSync();
    await closed;
    flushSync();
    await expect(sheet).toBeVisible();
  }}
/>

<Story
  name="ReopenedBeforeTheCloseEventOfACloseRequest"
  {template}
  play={async ({ canvas, userEvent }) => {
    const triggerButton = canvas.getByRole("button", { name: trigger });
    await userEvent.click(triggerButton);
    const sheet = canvas.getByRole("dialog");
    assert(sheet instanceof HTMLDialogElement);
    const closed = closeEventOf(sheet);
    sheet.requestClose();
    flushSync();
    triggerButton.click();
    flushSync();
    await closed;
    flushSync();
    await expect(sheet).toBeVisible();
  }}
/>

<Story
  name="FilePickerDismissed"
  template={withFileInput}
  play={async ({ canvas }) => {
    open = true;
    flushSync();
    const sheet = canvas.getByRole("dialog");
    canvas.getByLabelText(fileLabel).dispatchEvent(new Event("cancel", { bubbles: true }));
    flushSync();
    await expect(sheet).toBeVisible();
    await expect(within(sheet).getByText(body)).toBeVisible();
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
    const sheet = canvas.getByRole("dialog");
    sheet.click();
    await waitFor(() => expect(sheet).not.toBeVisible());
  }}
/>
