<script lang="ts">
  import Badge from "@gaffa/ui/Badge.svelte";
  import { button } from "@gaffa/ui/button.js";
  import Button from "@gaffa/ui/Button.svelte";
  import Field from "@gaffa/ui/Field.svelte";
  import Input from "@gaffa/ui/Input.svelte";
  import Label from "@gaffa/ui/Label.svelte";
  import { link } from "@gaffa/ui/link.js";
  import { Palette, RotateCcw } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import SectionCard from "#lib/components/SectionCard.svelte";
  import SectionForm from "#lib/components/SectionForm.svelte";

  import { brandColorPattern, brandStyle, defaultBrandColor } from "../brandColor";
  import type { Branding } from "../settings.types";
  import BrandImageForm from "./BrandImageForm.svelte";

  let {
    branding,
    errors,
    logoError,
    iconError,
  }: {
    branding: Branding;
    errors: Record<string, string>;
    logoError?: string;
    iconError?: string;
  } = $props();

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
        <!-- Without a default value, hydration removes the value attribute and the browser warns about an invalid color. -->
        <Input
          type="color"
          aria-label={$content.colorPicker}
          value={shown.toLowerCase()}
          defaultValue={shown.toLowerCase()}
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
      <p id="{colorId}-hint" class="max-w-prose text-sm text-muted">{$content.colorHint}</p>
    </fieldset>
  </SectionForm>
  <hr class="my-5 border-border" />
  <BrandImageForm
    kind="logo"
    bandName={branding.bandName}
    version={branding.logoVersion}
    error={logoError}
  />
  <hr class="my-5 border-border" />
  <BrandImageForm
    kind="icon"
    bandName={branding.bandName}
    version={branding.iconVersion}
    error={iconError}
  />
</SectionCard>
