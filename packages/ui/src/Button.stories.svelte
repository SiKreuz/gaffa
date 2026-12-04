<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { Plus } from "@lucide/svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, fn } from "storybook/test";

  import { buttonSizes, buttonVariants } from "./button.js";
  import Button from "./Button.svelte";

  const { Story } = defineMeta({ title: "UI/Button" });

  const onAccent = new Set<string>(["contrast", "translucent"]);

  const save = faker.lorem.words(1);
  const cancel = faker.lorem.words(2);
  const small = faker.lorem.words(3);
  const large = faker.lorem.words(4);
  const send = faker.lorem.words(5);
  const link = faker.lorem.words(6);
  const route = faker.lorem.words(7);
  const pressed = faker.lorem.words(8);
  const unpressed = faker.lorem.words(9);
  const yes = faker.lorem.words(10);
  const no = faker.lorem.words(11);
</script>

<Story
  name="Default"
  args={{ onclick: fn() }}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: save }));
    await expect(args.onclick).toHaveBeenCalledOnce();
  }}
>
  {#snippet template(args)}
    <Button variant="primary" onclick={args.onclick}>{save}</Button>
  {/snippet}
</Story>

<Story
  name="OnlySubmitsWhenAskedTo"
  args={{ onsubmit: fn() }}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: cancel }));
    await expect(args.onsubmit).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: save }));
    await expect(args.onsubmit).toHaveBeenCalledOnce();
  }}
>
  {#snippet template(args)}
    <form
      onsubmit={(event) => {
        event.preventDefault();
        args.onsubmit();
      }}
    >
      <Button>{cancel}</Button>
      <Button type="submit" variant="primary">{save}</Button>
    </form>
  {/snippet}
</Story>

<Story
  name="SizesItsIcon"
  asChild
  play={async ({ canvas }) => {
    const smallIcon = canvas.getByRole("button", { name: small }).querySelector("svg");
    const largeIcon = canvas.getByRole("button", { name: large }).querySelector("svg");
    await expect(smallIcon?.getBoundingClientRect().width).toBe(14);
    await expect(largeIcon?.getBoundingClientRect().width).toBe(16);
  }}
>
  <div class="flex gap-2">
    <Button size="sm"><Plus />{small}</Button>
    <Button size="lg"><Plus />{large}</Button>
  </div>
</Story>

<Story
  name="Loading"
  asChild
  play={async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: send });
    await expect(button).toBeDisabled();
    await expect(button).toHaveAttribute("aria-busy", "true");
    await expect(button.querySelectorAll("svg")).toHaveLength(2);
    await expect(button.querySelector("svg:not(.animate-spin)")).not.toBeVisible();
  }}
>
  <Button type="submit" loading><Plus />{send}</Button>
</Story>

<Story
  name="Disabled"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: save })).toBeDisabled();
  }}
>
  <Button variant="primary" disabled>{save}</Button>
</Story>

<Story
  name="Link"
  asChild
  play={async ({ canvas }) => {
    const anchor = canvas.getByRole("link", { name: link });
    await expect(anchor).toHaveAttribute("href", "/calendar");
    await expect(anchor).not.toHaveAttribute("target");
  }}
>
  <Button href="/calendar">{link}</Button>
</Story>

<Story
  name="External link"
  asChild
  play={async ({ canvas }) => {
    const anchor = canvas.getByRole("link", { name: route });
    await expect(anchor).toHaveAttribute("target", "_blank");
    await expect(anchor).toHaveAttribute("rel", "external noopener noreferrer");
  }}
>
  <Button href="https://maps.example.org" external>{route}</Button>
</Story>

<Story
  name="Toggle"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: pressed })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(canvas.getByRole("button", { name: unpressed })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  }}
>
  <div class="flex gap-2">
    <Button variant="toggle" aria-pressed="true">{pressed}</Button>
    <Button variant="toggle" aria-pressed="false">{unpressed}</Button>
    <Button variant="toggle" tone="success" aria-pressed="true">{yes}</Button>
    <Button variant="toggle" tone="danger" aria-pressed="true">{no}</Button>
  </div>
</Story>

<Story name="Variants" asChild>
  <div class="flex flex-col gap-3">
    {#each buttonVariants as variant (variant)}
      <div
        class={[
          "flex flex-wrap items-center gap-2 rounded-xl p-2",
          onAccent.has(variant) ? "bg-accent text-accent-contrast" : "bg-surface",
        ]}
      >
        {#each buttonSizes as size (size)}
          <Button {variant} {size}>{variant} {size}</Button>
        {/each}
      </div>
    {/each}
  </div>
</Story>
