<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn, within } from "storybook/test";
  import { userEvent as browserUserEvent } from "vitest/browser";

  import ConfirmButton from "./ConfirmButton.svelte";

  const { Story } = defineMeta({ title: "Components/ConfirmButton" });

  const de = getIntlayer("ConfirmButton", "de");
  const message = faker.lorem.sentence();
  const label = faker.lorem.word();
</script>

{#snippet template(args: { onsubmit: (formaction: string | null | undefined) => void })}
  <form
    onsubmit={(event) => {
      event.preventDefault();
      args.onsubmit(event.submitter?.getAttribute("formaction"));
    }}
  >
    <ConfirmButton {message} {label} formaction="?/delete" />
  </form>
{/snippet}

<Story
  name="Opened"
  args={{ onsubmit: fn() }}
  {template}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    const dialog = canvas.getByRole("dialog", { name: message });
    await expect(dialog).toBeVisible();
    await expect(within(dialog).getByRole("button", { name: de.cancel })).toHaveFocus();
  }}
/>

<Story
  name="Confirmed"
  args={{ onsubmit: fn() }}
  {template}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    const dialog = canvas.getByRole("dialog");
    const confirmButton = within(dialog).getByRole("button", { name: label });
    await expect(confirmButton).toHaveAttribute("formnovalidate");
    await userEvent.click(confirmButton);
    await expect(args.onsubmit).toHaveBeenCalledOnce();
    await expect(args.onsubmit).toHaveBeenCalledWith("?/delete");
  }}
/>

<Story
  name="Cancelled"
  args={{ onsubmit: fn() }}
  {template}
  play={async ({ args, canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: label });
    await userEvent.click(trigger);
    const dialog = canvas.getByRole("dialog");
    await userEvent.click(within(dialog).getByRole("button", { name: de.cancel }));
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
    const trigger = canvas.getByRole("button", { name: label });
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
    await userEvent.click(canvas.getByRole("button", { name: label }));
    const dialog = canvas.getByRole("dialog");
    await userEvent.click(dialog);
    await expect(dialog).not.toBeVisible();
    await expect(args.onsubmit).not.toHaveBeenCalled();
  }}
/>

{#snippet harmless(args: { onsubmit: (formaction: string | null | undefined) => void })}
  <form
    onsubmit={(event) => {
      event.preventDefault();
      args.onsubmit(event.submitter?.getAttribute("formaction"));
    }}
  >
    <ConfirmButton {message} {label} formaction="?/merge" destructive={false} />
  </form>
{/snippet}

<Story
  name="Not destructive"
  args={{ onsubmit: fn() }}
  template={harmless}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.click(within(canvas.getByRole("dialog")).getByRole("button", { name: label }));
    await expect(args.onsubmit).toHaveBeenCalledWith("?/merge");
  }}
/>

{#snippet small()}
  <form>
    <ConfirmButton {message} {label} size="xs" />
  </form>
{/snippet}

<Story
  name="Small"
  template={small}
  play={async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: label });
    await expect(trigger.getBoundingClientRect().height).toBeLessThan(32);
  }}
/>
