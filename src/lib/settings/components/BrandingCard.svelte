<script lang="ts">
  import Badge from "@gigorga/ui/Badge.svelte";
  import { button } from "@gigorga/ui/button.js";
  import Button from "@gigorga/ui/Button.svelte";
  import Field from "@gigorga/ui/Field.svelte";
  import Input from "@gigorga/ui/Input.svelte";
  import Label from "@gigorga/ui/Label.svelte";
  import { link } from "@gigorga/ui/link.js";
  import { Palette, RotateCcw } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import SectionCard from "#lib/components/SectionCard.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";

  import { brandColorPattern, brandStyle, defaultBrandColor } from "../brandColor";
  import type { Branding } from "../settings.types";
  import LogoForm from "./LogoForm.svelte";

  let {
    branding,
    errors,
    logoError,
  }: { branding: Branding; errors: Record<string, string>; logoError?: string } = $props();

  const content = useIntlayer("BrandingCard");
  const colorId = $props.id();

  const saved = $derived(branding.brandColor);
  let hex = $derived(saved);
  let shown = $derived(saved);

  function pick(value: string) {
    hex = value;
    if (brandColorPattern.test(value)) {
      shown = value;
    }
  }
</script>

<SectionCard
  id="branding"
  title={$content.title.value}
  icon={Palette}
  description={$content.description}
>
  <SectionForm action="?/branding">
    <Field label={$content.bandName} hint={$content.bandNameHint} error={errors.bandName}>
      <Input name="bandName" value={branding.bandName} maxlength={60} required />
    </Field>
    <fieldset class="flex flex-col gap-2" aria-describedby="{colorId}-hint">
      <Label as="legend" class="mb-1.5">{$content.color}</Label>
      <div class="flex flex-wrap items-center gap-3">
        <Input
          type="color"
          aria-label={$content.colorPicker}
          value={shown.toLowerCase()}
          oninput={(event: Event & { currentTarget: HTMLInputElement }) =>
            pick(event.currentTarget.value)}
          class="w-14"
        />
        <Input
          name="brandColor"
          aria-label={$content.colorHex}
          aria-invalid={errors.brandColor ? "true" : undefined}
          aria-describedby={errors.brandColor ? `${colorId}-error` : undefined}
          bind:value={() => hex, pick}
          maxlength={7}
          required
          class="w-32"
        />
        <Button variant="subtle" onclick={() => pick(defaultBrandColor)}>
          <RotateCcw />
          {$content.reset}
        </Button>
      </div>
      {#if errors.brandColor}
        <span id="{colorId}-error" class="text-sm text-danger">{errors.brandColor}</span>
      {/if}
      <div
        data-brand
        aria-hidden="true"
        style={brandStyle(shown)}
        class="flex flex-wrap items-center gap-2.5 rounded-xl bg-surface-2 p-3"
      >
        <span class="mr-1 text-sm text-muted">{$content.preview}</span>
        <span class="size-7 rounded-lg bg-side"></span>
        <span class={button({ variant: "primary", size: "sm" })}>{$content.previewButton}</span>
        <Badge tone="accent">{$content.previewBadge}</Badge>
        <span class={link({ variant: "accent" })}>{$content.previewLink}</span>
      </div>
      <p id="{colorId}-hint" class="text-sm text-muted">{$content.colorHint}</p>
    </fieldset>
  </SectionForm>
  <hr class="my-5 border-border" />
  <LogoForm bandName={branding.bandName} logoVersion={branding.logoVersion} error={logoError} />
</SectionCard>
