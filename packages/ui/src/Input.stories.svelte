<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, fn } from "storybook/test";

  import Input from "./Input.svelte";

  const { Story } = defineMeta({ title: "UI/Input" });

  let linkInput: HTMLInputElement | undefined = $state();
</script>

<Story
  name="Default"
  args={{ oninput: fn() }}
  play={async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: "Ort" });
    await userEvent.type(input, "Köln");
    await expect(input).toHaveValue("Köln");
    await expect(args.oninput).toHaveBeenCalled();
  }}
>
  {#snippet template(args)}
    <Input aria-label="Ort" name="city" oninput={args.oninput} />
  {/snippet}
</Story>

<Story
  name="Ref"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Markieren" }));
    await expect(canvas.getByRole("textbox", { name: "Link" })).toHaveFocus();
  }}
>
  {#snippet template()}
    <Input aria-label="Link" value="https://example.org" bind:ref={linkInput} />
    <button type="button" onclick={() => linkInput?.focus()}>Markieren</button>
  {/snippet}
</Story>

<Story
  name="Small"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Suche" })).toHaveValue("Lux");
  }}
>
  <Input aria-label="Suche" size="sm" value="Lux" />
</Story>

<Story
  name="Tones"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Offen" })).toBeVisible();
  }}
>
  <div class="flex flex-col gap-2">
    <Input aria-label="Offen" tone="warning" value="Offen" />
    <Input aria-label="Venue" tone="success" value="Venue" />
    <Input aria-label="Band" tone="accent" value="Band" />
    <Input aria-label="Support" tone="neutral" value="Support" />
  </div>
</Story>
