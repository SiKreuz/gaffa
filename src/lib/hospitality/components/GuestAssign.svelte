<script lang="ts">
  import Checkbox from "@gaffa/ui/Checkbox.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import type { PopoverTrigger } from "@gaffa/ui/popover.js";
  import Popover from "@gaffa/ui/Popover.svelte";
  import { UserPlus } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { enhance } from "#lib/enhance.js";
  import type { LodgingId, UserId } from "#lib/ids.js";
  import type { Member } from "#lib/user/user.types.js";

  let {
    lodgingId,
    spot,
    candidates,
    guestIds,
    elsewhere,
  }: {
    lodgingId: LodgingId;
    spot: string;
    candidates: Member[];
    guestIds: UserId[];
    elsewhere: Partial<Record<UserId, string>>;
  } = $props();

  const content = useIntlayer("GuestAssign");
  const label = $derived($content.assign({ spot }).value);
  const hintId = (memberId: UserId) => `${lodgingId}-${memberId}-hint`;

  function submitOnChange(event: Event & { currentTarget: HTMLInputElement }) {
    event.currentTarget.form?.requestSubmit();
  }
</script>

<Popover {label}>
  {#snippet trigger(attributes: PopoverTrigger)}
    <IconButton {...attributes} {label} title={label}><UserPlus /></IconButton>
  {/snippet}
  <p class="px-2.5 pt-1.5 pb-1 font-semibold">{label}</p>
  {#if candidates.length === 0}
    <p class="px-2.5 py-1.5 text-muted">{$content.nobody}</p>
  {/if}
  {#each candidates as member (member.id)}
    {const hint = $derived(elsewhere[member.id])}
    {const placedHere = $derived(guestIds.includes(member.id))}
    {const described = $derived(hint !== undefined || !placedHere)}
    <form
      method="POST"
      action="?/placeGuest"
      {@attach enhance(
        ({ formElement }) =>
          async ({ result, update }) => {
            await update({ reset: false });
            const box = formElement.elements.namedItem("sleeps");
            if (result.type !== "success" && box instanceof HTMLInputElement) {
              box.checked = guestIds.includes(member.id);
            }
          },
        { repeat: true },
      )}
      class="flex items-center justify-between gap-3 rounded-md px-2.5 py-1.5 hover:bg-surface-2"
    >
      <input type="hidden" name="lodgingId" value={lodgingId} />
      <input type="hidden" name="userId" value={member.id} />
      <Checkbox
        name="sleeps"
        label={member.name}
        checked={placedHere}
        aria-describedby={described ? hintId(member.id) : undefined}
        onchange={submitOnChange}
      />
      {#if hint !== undefined}
        <span id={hintId(member.id)} class="text-xs text-muted">{hint}</span>
      {:else if !placedHere}
        <span id={hintId(member.id)} class="text-xs text-warning">{$content.unplaced}</span>
      {/if}
    </form>
  {/each}
</Popover>
