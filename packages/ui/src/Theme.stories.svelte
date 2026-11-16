<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Badge from "./Badge.svelte";
  import Button from "./Button.svelte";
  import Field from "./Field.svelte";
  import Input from "./Input.svelte";
  import Link from "./Link.svelte";
  import Message from "./Message.svelte";

  const { Story } = defineMeta({ title: "UI/Theme" });

  const hues = [335, 50, 110, 155, 200, 262, 300];
  const schemes = ["light", "dark"] as const;
</script>

<Story
  name="Brand hues"
  asChild
  play={async ({ canvas }) => {
    const primaries = canvas.getAllByRole("button", { name: "Primary" });
    await expect(primaries).toHaveLength(hues.length * schemes.length);
    const accents = new Set(primaries.map((primary) => getComputedStyle(primary).backgroundColor));
    await expect(accents.size).toBe(primaries.length);
  }}
>
  <div class="flex flex-col gap-3">
    {#each schemes as scheme (scheme)}
      {#each hues as hue (hue)}
        <section
          data-brand
          aria-label="{scheme} {hue}"
          style="color-scheme: {scheme}; --brand-hue: {hue}; --brand-chroma-scale: 1"
          class="flex flex-col gap-3 bg-bg p-3 text-text"
        >
          <div class="flex flex-wrap items-center gap-2 rounded-lg bg-surface p-3">
            <Button variant="primary">Primary</Button>
            <Button>Secondary</Button>
            <Button variant="subtle">Subtle</Button>
            <Badge tone="accent">Accent</Badge>
            <Badge tone="accent" variant="solid">3</Badge>
            <Link href="#{scheme}-{hue}" variant="accent">Link</Link>
            <span class="text-sm text-muted">Muted</span>
          </div>
          <Field label="Field {scheme} {hue}" hint="Hint">
            <Input value="Value" />
          </Field>
          <Message tone="success">Saved</Message>
          <div class="flex items-center gap-3 rounded-lg bg-side p-3 text-side-text">
            <span class="font-bold">Band</span>
            <span class="text-side-muted">Gigs</span>
            <span class="rounded-md bg-side-active px-2 py-1">Songs</span>
          </div>
        </section>
      {/each}
    {/each}
  </div>
</Story>
