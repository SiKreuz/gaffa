<script module lang="ts">
  import { Plus } from "@lucide/svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, fn } from "storybook/test";

  import { buttonSizes, buttonVariants } from "./button.js";
  import Button from "./Button.svelte";

  const { Story } = defineMeta({ title: "UI/Button" });

  const onAccent = new Set<string>(["contrast", "translucent"]);
</script>

<Story
  name="Default"
  args={{ onclick: fn() }}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Speichern" }));
    await expect(args.onclick).toHaveBeenCalledOnce();
  }}
>
  {#snippet template(args)}
    <Button variant="primary" onclick={args.onclick}>Speichern</Button>
  {/snippet}
</Story>

<Story
  name="OnlySubmitsWhenAskedTo"
  args={{ onsubmit: fn() }}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Abbrechen" }));
    await expect(args.onsubmit).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: "Speichern" }));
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
      <Button>Abbrechen</Button>
      <Button type="submit" variant="primary">Speichern</Button>
    </form>
  {/snippet}
</Story>

<Story
  name="SizesItsIcon"
  asChild
  play={async ({ canvas }) => {
    const small = canvas.getByRole("button", { name: "Klein" }).querySelector("svg");
    const large = canvas.getByRole("button", { name: "Groß" }).querySelector("svg");
    await expect(small?.getBoundingClientRect().width).toBe(14);
    await expect(large?.getBoundingClientRect().width).toBe(16);
  }}
>
  <div class="flex gap-2">
    <Button size="sm"><Plus />Klein</Button>
    <Button size="lg"><Plus />Groß</Button>
  </div>
</Story>

<Story
  name="Loading"
  asChild
  play={async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Senden" });
    await expect(button).toBeDisabled();
    await expect(button).toHaveAttribute("aria-busy", "true");
    await expect(button.querySelectorAll("svg")).toHaveLength(2);
    await expect(button.querySelector("svg:not(.animate-spin)")).not.toBeVisible();
  }}
>
  <Button type="submit" loading><Plus />Senden</Button>
</Story>

<Story
  name="Disabled"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Speichern" })).toBeDisabled();
  }}
>
  <Button variant="primary" disabled>Speichern</Button>
</Story>

<Story
  name="Link"
  asChild
  play={async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "Kalender" });
    await expect(link).toHaveAttribute("href", "/calendar");
    await expect(link).not.toHaveAttribute("target");
  }}
>
  <Button href="/calendar">Kalender</Button>
</Story>

<Story
  name="External link"
  asChild
  play={async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "Route" });
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "external noopener noreferrer");
  }}
>
  <Button href="https://maps.example.org" external>Route</Button>
</Story>

<Story
  name="Toggle"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Fix" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(canvas.getByRole("button", { name: "Flexibel" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  }}
>
  <div class="flex gap-2">
    <Button variant="toggle" aria-pressed="true">Fix</Button>
    <Button variant="toggle" aria-pressed="false">Flexibel</Button>
    <Button variant="toggle" tone="success" aria-pressed="true">Ja</Button>
    <Button variant="toggle" tone="danger" aria-pressed="true">Nein</Button>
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
