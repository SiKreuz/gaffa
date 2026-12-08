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
  let editing = $state(true);

  const { Story } = defineMeta({
    title: "UI/Sheet",
    beforeEach: () => {
      open = false;
      mounted = true;
      editing = true;
    },
  });

  const trigger = faker.lorem.words(1);
  const closeLabel = faker.lorem.words(2);
  const title = faker.lorem.sentence(3);
  const body = faker.lorem.sentence(6);
  const fileLabel = faker.lorem.words(2);
  const noteLabel = faker.lorem.words(2);
  const sendLabel = faker.lorem.words(2);
  const cancelLabel = faker.lorem.words(2);
  const searchLabel = faker.lorem.words(2);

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

{#snippet withNote()}
  <Button onclick={() => (open = true)}>{trigger}</Button>
  <Sheet bind:open {title} {closeLabel}>
    <form
      class="flex flex-col gap-2"
      onsubmit={(event) => {
        event.preventDefault();
        event.currentTarget.reset();
      }}
    >
      <label class="flex flex-col gap-1 text-sm">{noteLabel} <input class="border" /></label>
      <Button type="submit">{sendLabel}</Button>
    </form>
  </Sheet>
{/snippet}

{#snippet editor()}
  <Button onclick={() => (open = true)}>{trigger}</Button>
  <Sheet bind:open {title} {closeLabel}>
    {#if editing}
      <label class="flex flex-col gap-1 text-sm">{noteLabel} <input class="border" /></label>
      <Button onclick={() => (editing = false)}>{cancelLabel}</Button>
    {:else}
      <p class="text-sm text-muted">{body}</p>
    {/if}
  </Sheet>
{/snippet}

{#snippet withSearch()}
  <Button onclick={() => (open = true)}>{trigger}</Button>
  <Sheet bind:open {title} {closeLabel}>
    <input
      role="combobox"
      aria-expanded="false"
      aria-controls="sheet-search-results"
      aria-label={searchLabel}
      class="border"
    />
    <div id="sheet-search-results"></div>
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

<Story
  name="KeepsTypedInputOnBackdropAndEscape"
  template={withNote}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: trigger }));
    const sheet = canvas.getByRole("dialog");
    await browserUserEvent.type(within(sheet).getByLabelText(noteLabel), body);
    sheet.click();
    await browserUserEvent.keyboard("{Escape}");
    await browserUserEvent.keyboard("{Escape}");

    await expect(sheet).toBeVisible();
    await expect(within(sheet).getByLabelText(noteLabel)).toHaveValue(body);
    await userEvent.click(within(sheet).getByRole("button", { name: closeLabel }));
    await waitFor(() => expect(sheet).not.toBeVisible());
  }}
/>

<Story
  name="BackdropClosesAfterTheFormWasSent"
  template={withNote}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: trigger }));
    const sheet = canvas.getByRole("dialog");
    await browserUserEvent.type(within(sheet).getByLabelText(noteLabel), body);
    await userEvent.click(within(sheet).getByRole("button", { name: sendLabel }));
    sheet.click();

    await waitFor(() => expect(sheet).not.toBeVisible());
  }}
/>

<Story
  name="BackdropClosesOnceTheChangedFieldsAreGone"
  template={editor}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: trigger }));
    const sheet = canvas.getByRole("dialog");
    await browserUserEvent.type(within(sheet).getByLabelText(noteLabel), body);
    await userEvent.click(within(sheet).getByRole("button", { name: cancelLabel }));
    sheet.click();

    await waitFor(() => expect(sheet).not.toBeVisible());
  }}
/>

<Story
  name="ASearchIsNoChange"
  template={withSearch}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: trigger }));
    const sheet = canvas.getByRole("dialog");
    await browserUserEvent.type(within(sheet).getByRole("combobox", { name: searchLabel }), body);
    sheet.click();

    await waitFor(() => expect(sheet).not.toBeVisible());
  }}
/>
