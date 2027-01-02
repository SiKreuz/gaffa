<script lang="ts">
  import { resolve } from "$app/paths";
  import { button } from "@gaffa/ui/button.js";
  import Button from "@gaffa/ui/Button.svelte";
  import Label from "@gaffa/ui/Label.svelte";
  import Mark from "@gaffa/ui/Mark.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import { Trash2, Upload } from "@lucide/svelte";
  import { tick } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { enhance } from "#lib/enhance.js";
  import type { ValidationMessage } from "#lib/forms.js";

  import { brandImageAccept, logoProblem } from "../logo";
  import type { BrandImage } from "../logo";

  let {
    kind,
    bandName,
    version,
    error,
  }: {
    kind: BrandImage;
    bandName: string;
    version: number | null;
    error: string | undefined;
  } = $props();

  const content = useIntlayer("BrandImageForm");
  const text = $derived($content[kind]);
  const removeAction = $derived(kind === "logo" ? "?/removeLogo" : "?/removeIcon");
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
    problem = logoProblem(file, kind);
    if (problem === undefined) {
      input.form?.requestSubmit();
    } else {
      input.value = "";
    }
  }
</script>

<form
  method="POST"
  action="?/{kind}"
  enctype="multipart/form-data"
  {@attach enhance(
    () => {
      problem = undefined;
    },
    { repeat: true },
  )}
>
  <fieldset class="flex flex-col gap-2">
    <Label as="legend" class="mb-2">{text.label}</Label>
    <div class="flex flex-wrap items-center gap-4">
      {#if kind === "icon"}
        {#if version === null}
          <Mark tile class="size-16 shrink-0" />
        {:else}
          <img
            src="{resolve('/favicon.svg')}?v={version}"
            alt={bandName}
            class="size-16 shrink-0 rounded-xl object-contain"
          />
        {/if}
      {:else}
        <span
          class="flex h-16 w-52 shrink-0 items-center justify-center gap-2 rounded-xl bg-side px-2 text-sm font-bold text-side-text"
        >
          {#if version === null}
            <Mark size="sm" />
            <span class="line-clamp-2 min-w-0 text-center wrap-break-word">{bandName}</span>
          {:else}
            <img
              src="{resolve('/branding/logo')}?v={version}"
              alt={bandName}
              class="max-h-10 max-w-48 object-contain"
            />
          {/if}
        </span>
      {/if}
      <div class="flex flex-wrap items-center gap-2">
        <label class={button({ variant: "secondary", size: "md" })}>
          <Upload />
          {version === null ? text.upload : text.replace}
          <input
            type="file"
            name={kind}
            accept={brandImageAccept(kind)}
            class="sr-only"
            aria-describedby={describedBy}
            onclick={(event) => (event.currentTarget.value = "")}
            onchange={picked}
          />
        </label>
        {#if version !== null}
          <Button type="submit" variant="subtle" formaction={removeAction}>
            <Trash2 />
            {$content.remove}
          </Button>
        {/if}
      </div>
    </div>
    <p id="{id}-hint" class="max-w-prose text-sm text-muted">{text.hint}</p>
    {#if message}
      <Message id="{id}-error" tone="danger">{message}</Message>
    {/if}
  </fieldset>
</form>
