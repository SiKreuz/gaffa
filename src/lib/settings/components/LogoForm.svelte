<script lang="ts">
  import { enhance } from "$app/forms";
  import { resolve } from "$app/paths";
  import { button } from "@gigorga/ui/button.js";
  import Button from "@gigorga/ui/Button.svelte";
  import Label from "@gigorga/ui/Label.svelte";
  import Message from "@gigorga/ui/Message.svelte";
  import { AudioLines, Trash2, Upload } from "@lucide/svelte";
  import { tick } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { ValidationMessage } from "#lib/forms.js";

  import { logoAccept, logoProblem } from "../logo";

  let {
    bandName,
    logoVersion,
    error,
  }: { bandName: string; logoVersion: number | null; error: string | undefined } = $props();

  const content = useIntlayer("LogoForm");
  const id = $props.id();

  let problem: ValidationMessage | undefined = $state();

  const message = $derived(problem ? $content.problems[problem].value : error);
  const describedBy = $derived(message ? `${id}-hint ${id}-error` : `${id}-hint`);

  async function picked(event: Event & { currentTarget: HTMLInputElement }) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    problem = undefined;
    await tick();
    problem = logoProblem(file);
    if (problem === undefined) {
      input.form?.requestSubmit();
    } else {
      input.value = "";
    }
  }
</script>

<form
  method="POST"
  action="?/logo"
  enctype="multipart/form-data"
  use:enhance={() => {
    problem = undefined;
  }}
>
  <fieldset class="flex flex-col gap-2">
    <Label as="legend" class="mb-2">{$content.logo}</Label>
    <div class="flex flex-wrap items-center gap-4">
      <span
        class="flex h-16 w-52 shrink-0 items-center justify-center gap-2 rounded-xl bg-side px-2 text-sm font-bold text-side-text"
      >
        {#if logoVersion === null}
          <AudioLines class="size-4 shrink-0" aria-hidden="true" />
          <span class="line-clamp-2 min-w-0 text-center wrap-break-word">{bandName}</span>
        {:else}
          <img
            src="{resolve('/branding/logo')}?v={logoVersion}"
            alt={bandName}
            class="max-h-10 max-w-48 object-contain"
          />
        {/if}
      </span>
      <div class="flex flex-wrap items-center gap-2">
        <label class={button({ variant: "secondary", size: "md" })}>
          <Upload />
          {logoVersion === null ? $content.upload : $content.replace}
          <input
            type="file"
            name="logo"
            accept={logoAccept}
            class="sr-only"
            aria-describedby={describedBy}
            onchange={picked}
          />
        </label>
        {#if logoVersion !== null}
          <Button type="submit" variant="subtle" formaction="?/removeLogo">
            <Trash2 />
            {$content.remove}
          </Button>
        {/if}
      </div>
    </div>
    <p id="{id}-hint" class="text-sm text-muted">{$content.hint}</p>
    {#if message}
      <Message id="{id}-error" tone="danger">{message}</Message>
    {/if}
  </fieldset>
</form>
