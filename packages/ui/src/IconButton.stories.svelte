<script module lang="ts">
  import { Pencil, Phone, Trash2 } from "@lucide/svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, fn } from "storybook/test";

  import IconButton from "./IconButton.svelte";

  const { Story } = defineMeta({ title: "UI/IconButton" });
</script>

<Story
  name="Default"
  args={{ onclick: fn() }}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Bearbeiten" }));
    await expect(args.onclick).toHaveBeenCalledOnce();
  }}
>
  {#snippet template(args)}
    <IconButton label="Bearbeiten" onclick={args.onclick}><Pencil /></IconButton>
  {/snippet}
</Story>

<Story
  name="DoesNotSubmit"
  args={{ onsubmit: fn() }}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Entfernen" }));
    await expect(args.onsubmit).not.toHaveBeenCalled();
  }}
>
  {#snippet template(args)}
    <form
      onsubmit={(event) => {
        event.preventDefault();
        args.onsubmit();
      }}
    >
      <IconButton label="Entfernen" tone="danger"><Trash2 /></IconButton>
    </form>
  {/snippet}
</Story>

<Story
  name="Danger"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Entfernen" })).toBeVisible();
  }}
>
  <IconButton label="Entfernen" tone="danger"><Trash2 /></IconButton>
</Story>

<Story
  name="Link"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Anrufen" })).toHaveAttribute(
      "href",
      "tel:+491234",
    );
  }}
>
  <IconButton label="Anrufen" href="tel:+491234"><Phone /></IconButton>
</Story>

<Story
  name="External link"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Karte" })).toHaveAttribute("target", "_blank");
  }}
>
  <IconButton label="Karte" href="https://maps.example.org" external><Phone /></IconButton>
</Story>
