<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { GripVertical, Pencil, Phone, Trash2 } from "@lucide/svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, fn } from "storybook/test";

  import IconButton from "./IconButton.svelte";

  const { Story } = defineMeta({ title: "UI/IconButton" });

  const edit = faker.lorem.words(1);
  const remove = faker.lorem.words(2);
  const call = faker.lorem.words(3);
  const map = faker.lorem.words(4);
</script>

<Story
  name="Default"
  args={{ onclick: fn() }}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: edit }));
    await expect(args.onclick).toHaveBeenCalledOnce();
  }}
>
  {#snippet template(args)}
    <IconButton label={edit} onclick={args.onclick}><Pencil /></IconButton>
  {/snippet}
</Story>

<Story
  name="Sizes"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: edit })).toHaveProperty("offsetHeight", 32);
    await expect(canvas.getByRole("button", { name: remove })).toHaveProperty("offsetHeight", 28);
  }}
>
  <div class="flex items-center gap-2">
    <IconButton label={edit} size="sm"><Pencil /></IconButton>
    <IconButton label={remove} size="xs"><Trash2 /></IconButton>
  </div>
</Story>

<Story
  name="DoesNotSubmit"
  args={{ onsubmit: fn() }}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: remove }));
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
      <IconButton label={remove} tone="danger"><Trash2 /></IconButton>
    </form>
  {/snippet}
</Story>

<Story
  name="Danger"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: remove })).toBeVisible();
  }}
>
  <IconButton label={remove} tone="danger"><Trash2 /></IconButton>
</Story>

<Story
  name="Grab"
  args={{ onpointerdown: fn() }}
  play={async ({ args, canvas }) => {
    const handle = canvas.getByRole("button", { name: edit });
    handle.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    await expect(args.onpointerdown).toHaveBeenCalledOnce();
    await expect(getComputedStyle(handle).touchAction).toBe("none");
  }}
>
  {#snippet template(args)}
    <IconButton label={edit} grab onpointerdown={args.onpointerdown}><GripVertical /></IconButton>
  {/snippet}
</Story>

<Story
  name="Link"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: call })).toHaveAttribute("href", "tel:+491234");
  }}
>
  <IconButton label={call} href="tel:+491234"><Phone /></IconButton>
</Story>

<Story
  name="External link"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: map })).toHaveAttribute("target", "_blank");
  }}
>
  <IconButton label={map} href="https://maps.example.org" external><Phone /></IconButton>
</Story>
