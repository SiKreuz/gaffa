<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, within } from "storybook/test";
  import { userEvent as browserUserEvent } from "vitest/browser";

  import Button from "./Button.svelte";
  import Dialog from "./Dialog.svelte";

  let open = $state(false);

  const { Story } = defineMeta({
    title: "UI/Dialog",
    beforeEach: () => {
      open = false;
    },
  });
</script>

{#snippet template()}
  <Button onclick={() => (open = true)}>Öffnen</Button>
  <Dialog bind:open title="Gig wirklich löschen?">
    <p class="text-sm text-muted">Das lässt sich nicht rückgängig machen.</p>
    {#snippet actions()}
      <Button onclick={() => (open = false)}>Abbrechen</Button>
    {/snippet}
  </Dialog>
{/snippet}

<Story
  name="Opened"
  {template}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Öffnen" }));
    const dialog = canvas.getByRole("dialog", { name: "Gig wirklich löschen?" });
    await expect(dialog).toBeVisible();
    await expect(within(dialog).getByText("Das lässt sich nicht rückgängig machen.")).toBeVisible();
  }}
/>

<Story
  name="ClosedByAction"
  {template}
  play={async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Öffnen" });
    await userEvent.click(trigger);
    const dialog = canvas.getByRole("dialog");
    await userEvent.click(within(dialog).getByRole("button", { name: "Abbrechen" }));
    await expect(dialog).not.toBeVisible();
    await expect(trigger).toHaveFocus();
  }}
/>

<Story
  name="Escaped"
  {template}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Öffnen" }));
    const dialog = canvas.getByRole("dialog");
    await browserUserEvent.keyboard("{Escape}");
    await expect(dialog).not.toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Öffnen" }));
    await expect(dialog).toBeVisible();
  }}
/>

<Story
  name="BackdropClicked"
  {template}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Öffnen" }));
    const dialog = canvas.getByRole("dialog");
    await userEvent.click(dialog);
    await expect(dialog).not.toBeVisible();
  }}
/>
