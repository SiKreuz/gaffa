<script lang="ts">
  import Button from "@gaffa/ui/Button.svelte";
  import Kbd from "@gaffa/ui/Kbd.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import { tick } from "svelte";
  import type { Snippet } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { formSnapshot } from "#lib/dirty.js";
  import { enhance } from "#lib/enhance.js";
  import type { SaveFailure } from "#lib/enhance.js";
  import { mayPost } from "#lib/user/access.svelte.js";

  import SaveFailed from "./SaveFailed.svelte";
  import UnsavedChangesGuard from "./UnsavedChangesGuard.svelte";

  let {
    action,
    children,
    extra,
    label,
    onsaved,
    oncancel,
    editable = mayPost(action),
    upload = false,
  }: {
    action: string;
    children: Snippet;
    extra?: Snippet;
    label?: string;
    onsaved?: () => void;
    oncancel?: () => void;
    editable?: boolean;
    upload?: boolean;
  } = $props();

  let status = $state<"idle" | "saving" | "saved" | "error">("idle");
  let failure = $state<SaveFailure | null>(null);
  let timer: ReturnType<typeof setTimeout> | undefined;

  const content = useIntlayer("SectionForm");

  let guard: UnsavedChangesGuard;
  let initial = "";
  let changed = $state(false);
  let mac = $state(false);

  function track(form: HTMLFormElement) {
    mac = /Mac|iPhone|iPad/u.test(navigator.userAgent);
    const snapshot = () => formSnapshot(new FormData(form));
    initial = snapshot();
    async function compare() {
      await tick();
      changed = snapshot() !== initial;
    }
    form.addEventListener("input", compare);
    form.addEventListener("change", compare);
    form.addEventListener("click", compare);
    form.addEventListener("keydown", onkeydown);
    return () => {
      form.removeEventListener("keydown", onkeydown);
      form.removeEventListener("input", compare);
      form.removeEventListener("change", compare);
      form.removeEventListener("click", compare);
    };
  }

  function cancel() {
    if (oncancel) {
      guard.ask(oncancel);
    }
  }

  function onkeydown(event: KeyboardEvent) {
    const { target } = event;
    if (
      !editable ||
      event.defaultPrevented ||
      !(target instanceof Element) ||
      target.closest("dialog") ||
      target.getAttribute("aria-expanded") === "true"
    ) {
      return;
    }
    if (event.key === "Escape" && oncancel) {
      event.preventDefault();
      cancel();
    } else if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      target.closest("form")?.requestSubmit();
    }
  }
</script>

<form
  method="POST"
  {action}
  enctype={upload ? "multipart/form-data" : undefined}
  class="flex flex-col gap-5"
  {@attach track}
  {@attach enhance(
    ({ formData, formElement }) => {
      const sent = formSnapshot(formData);
      status = "saving";
      clearTimeout(timer);
      return async ({ result, update }) => {
        const editedMeanwhile = formSnapshot(new FormData(formElement)) !== sent;
        await update({ reset: false });
        if (result.type === "error") {
          status = "idle";
          return;
        }
        status = result.type === "success" ? "saved" : "error";
        if (result.type === "success") {
          onsaved?.();
          await tick();
          const current = formSnapshot(new FormData(formElement));
          initial = editedMeanwhile ? sent : current;
          changed = current !== initial;
        }
        timer = setTimeout(() => (status = "idle"), 2500);
      };
    },
    { onfailure: (next) => (failure = next) },
  )}
>
  {#if editable}
    <!-- Enter in a field submits through the form's first submit button, so this one saves before any delete or cancel button in `extra` gets the chance. -->
    <button type="submit" class="sr-only" tabindex="-1" aria-hidden="true">
      {label ?? $content.save}
    </button>
  {/if}
  <fieldset disabled={!editable} class="contents">
    {@render children()}
  </fieldset>
  <UnsavedChangesGuard bind:this={guard} dirty={changed && status !== "saving"} />
  {#if editable}
    <div class="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
      {#if status === "saved" && !onsaved}
        <Message tone="success">{$content.saved}</Message>
      {:else if status === "error"}
        <Message tone="danger">{$content.checkInput}</Message>
      {/if}
      <SaveFailed {failure} />
      {#if extra}
        {@render extra()}
      {/if}
      {#if oncancel}
        <Button onclick={cancel} aria-keyshortcuts="Escape">
          {$content.cancel}<Kbd>{$content.escapeKey}</Kbd>
        </Button>
      {/if}
      <Button
        type="submit"
        variant="primary"
        loading={status === "saving"}
        aria-keyshortcuts={mac ? "Meta+Enter" : "Control+Enter"}
      >
        {label ?? $content.save}<Kbd class="border-transparent bg-black/15 text-current">
          {mac ? $content.saveKeyMac : $content.saveKey}
        </Kbd>
      </Button>
    </div>
  {/if}
</form>
