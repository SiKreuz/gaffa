<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, fn, within } from "storybook/test";
  import { userEvent as browserUserEvent } from "vitest/browser";

  import ConfirmButton from "./ConfirmButton.svelte";

  const { Story } = defineMeta({ title: "Components/ConfirmButton" });
</script>

{#snippet template(args: { onsubmit: (formaction: string | null | undefined) => void })}
  <form
    onsubmit={(event) => {
      event.preventDefault();
      args.onsubmit(event.submitter?.getAttribute("formaction"));
    }}
  >
    <ConfirmButton message="Gig wirklich löschen?" label="Löschen" formaction="?/delete" />
  </form>
{/snippet}

<Story
  name="Opened"
  args={{ onsubmit: fn() }}
  {template}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Löschen" }));
    const dialog = canvas.getByRole("dialog", { name: "Gig wirklich löschen?" });
    await expect(dialog).toBeVisible();
    await expect(within(dialog).getByRole("button", { name: "Abbrechen" })).toHaveFocus();
  }}
/>

<Story
  name="Confirmed"
  args={{ onsubmit: fn() }}
  {template}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Löschen" }));
    const dialog = canvas.getByRole("dialog");
    await userEvent.click(within(dialog).getByRole("button", { name: "Löschen" }));
    await expect(args.onsubmit).toHaveBeenCalledOnce();
    await expect(args.onsubmit).toHaveBeenCalledWith("?/delete");
  }}
/>

<Story
  name="Cancelled"
  args={{ onsubmit: fn() }}
  {template}
  play={async ({ args, canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Löschen" });
    await userEvent.click(trigger);
    const dialog = canvas.getByRole("dialog");
    await userEvent.click(within(dialog).getByRole("button", { name: "Abbrechen" }));
    await expect(dialog).not.toBeVisible();
    await expect(trigger).toHaveFocus();
    await expect(args.onsubmit).not.toHaveBeenCalled();
  }}
/>

<Story
  name="Escaped"
  args={{ onsubmit: fn() }}
  {template}
  play={async ({ args, canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Löschen" });
    await userEvent.click(trigger);
    const dialog = canvas.getByRole("dialog");
    await browserUserEvent.keyboard("{Escape}");
    await expect(dialog).not.toBeVisible();
    await expect(trigger).toHaveFocus();
    await expect(args.onsubmit).not.toHaveBeenCalled();
  }}
/>

<Story
  name="Backdrop clicked"
  args={{ onsubmit: fn() }}
  {template}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Löschen" }));
    const dialog = canvas.getByRole("dialog");
    await userEvent.click(dialog);
    await expect(dialog).not.toBeVisible();
    await expect(args.onsubmit).not.toHaveBeenCalled();
  }}
/>
