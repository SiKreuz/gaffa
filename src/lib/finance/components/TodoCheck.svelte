<script lang="ts">
  import type { SubmitFunction } from "$app/forms";
  import Checkbox from "@gaffa/ui/Checkbox.svelte";

  import { enhance } from "#lib/enhance.js";

  import type { CheckKind } from "../checks";
  import type { CheckRef } from "../finance.schema";
  import { keepFocus } from "./todoFocus";

  let {
    item,
    check,
    checked,
    label,
    caption = null,
    announced,
    onresult,
  }: {
    item: CheckRef;
    check: CheckKind;
    checked: boolean;
    label: string;
    caption?: string | null;
    announced: (on: boolean) => string;
    onresult?: (message: string) => void;
  } = $props();

  const tick: SubmitFunction = ({ formData, formElement }) => {
    const on = formData.has("on");
    const restoreFocus = keepFocus(formElement.closest("tr") ?? formElement, check);
    return async ({ result, update }) => {
      if (result.type === "success") {
        onresult?.(announced(on));
      } else {
        onresult?.("");
      }
      await update({ reset: false, navigate: false });
      const box = formElement.elements.namedItem("on");
      if (result.type !== "success" && box instanceof HTMLInputElement) {
        box.checked = checked;
      }
      restoreFocus();
    };
  };

  function submitNow(event: Event & { currentTarget: HTMLInputElement }) {
    event.currentTarget.form?.requestSubmit();
  }
</script>

<form method="POST" action="?/setCheck" {@attach enhance(tick, { repeat: true })}>
  <input type="hidden" name="items" value={JSON.stringify([item])} />
  <input type="hidden" name="check" value={check} />
  {#if caption === null}
    <Checkbox name="on" value="1" {checked} {label} hideLabel onchange={submitNow} />
  {:else}
    <Checkbox
      name="on"
      value="1"
      {checked}
      label={caption}
      aria-label={label}
      onchange={submitNow}
    />
  {/if}
</form>
