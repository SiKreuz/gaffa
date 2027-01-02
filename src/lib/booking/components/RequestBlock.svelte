<script lang="ts">
  import Badge from "@gaffa/ui/Badge.svelte";
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import CardBody from "@gaffa/ui/CardBody.svelte";
  import CardHeader from "@gaffa/ui/CardHeader.svelte";
  import Fact from "@gaffa/ui/Fact.svelte";
  import FactList from "@gaffa/ui/FactList.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import { Pencil, Send } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import type { GigContact } from "#lib/contact/contact.types.js";
  import { enhance } from "#lib/enhance.js";
  import type { GigRequest } from "#lib/gig/gig.types.js";
  import { followUpState, lastDay } from "#lib/gig/status.js";
  import { useFormat } from "#lib/i18n/context.js";
  import { allowed } from "#lib/user/access.svelte.js";

  import { canFollowUp, requestContact, venueMaySayYes } from "../booking";
  import type { Counterpart } from "../booking";
  import type { Availability, BookingOption } from "../booking.types";
  import CloseRequestDialog from "./CloseRequestDialog.svelte";
  import FollowUpForm from "./FollowUpForm.svelte";
  import VenueYesDialog from "./VenueYesDialog.svelte";

  let {
    request,
    status,
    date,
    openUntil = null,
    contacts,
    today,
    errors,
    place,
    availability,
    options,
    engineerOpen = false,
    houseEngineer = false,
  }: {
    request: GigRequest;
    status: BookingOption["status"];
    date: string;
    openUntil?: string | null;
    contacts: GigContact[];
    today: string;
    errors: Record<string, string>;
    place: Counterpart & { city: string };
    availability: Availability;
    options: BookingOption[];
    engineerOpen?: boolean;
    houseEngineer?: boolean;
  } = $props();

  const content = useIntlayer("RequestBlock");
  const format = useFormat();

  const followUp = $derived(followUpState({ ...request, status, date, openUntil }, today));
  const contact = $derived(requestContact(contacts));
  const open = $derived(status === "requested");
  const followable = $derived(canFollowUp({ status, date, openUntil }, today));

  const changeable = $derived(followable && allowed("edit"));
  let editingFollowUp = $state(false);
  let returnFocusToChange = false;

  function closeFollowUp() {
    returnFocusToChange = true;
    editingFollowUp = false;
  }

  function focusChangeOnReturn(button: HTMLElement) {
    if (returnFocusToChange) {
      returnFocusToChange = false;
      button.focus();
    }
  }

  let closing = $state(false);
  let accepting = $state(false);
  let pending = $state(false);

  const submitting = () => {
    pending = true;
    return async ({ update }: { update: () => Promise<void> }) => {
      await update();
      pending = false;
    };
  };
</script>

<Card as="section" id="request" class="scroll-mt-24">
  <CardHeader title={$content.title.value} icon={Send} divider={false}>
    {#snippet actions()}
      {#if followUp?.kind === "due"}
        <Badge tone="warning">
          {followUp.days === 0 ? $content.dueToday : $content.dueSince({ count: followUp.days })}
        </Badge>
      {:else if followUp?.kind === "stale"}
        <Badge tone="warning">{$content.stale({ count: followUp.weeks })}</Badge>
      {/if}
    {/snippet}
  </CardHeader>
  <CardBody class="flex flex-col gap-4">
    <FactList>
      {#if request.requestedAt !== null}
        <Fact label={$content.requestedOn.value}>
          {request.requestedBy === null
            ? format.date(request.requestedAt)
            : $content.requestedOnBy({
                date: format.date(request.requestedAt),
                name: request.requestedBy,
              })}
        </Fact>
      {/if}
      <Fact label={$content.with.value}>
        {#if place.kind === "act"}
          {contact?.contact.name ?? $content.infoAddress.value} · {place.name}
        {:else if contact === null}
          {$content.infoAddress}
        {:else}
          {contact.contact.name} · {$content.contactRole.booker}
        {/if}
      </Fact>
      {#if openUntil !== null}
        <Fact label={$content.date.value}>
          {$content.dateOpen} · {format.dayRange(date, openUntil)}
        </Fact>
      {/if}
      {#if open && (request.followUpOn !== null || changeable)}
        <Fact label={$content.followUpOn.value}>
          {#if request.followUpOn !== null}
            {format.date(request.followUpOn)}
          {/if}
          {#if changeable && !editingFollowUp}
            <Button
              {@attach focusChangeOnReturn}
              variant="subtle"
              size="xs"
              class={request.followUpOn === null ? undefined : "ml-1"}
              aria-label={request.followUpOn === null ? undefined : $content.changeFollowUp}
              onclick={() => (editingFollowUp = true)}
            >
              <Pencil />
              {request.followUpOn === null ? $content.setFollowUp : $content.change}
            </Button>
          {/if}
        </Fact>
      {/if}
    </FactList>
    {#if changeable && editingFollowUp}
      <FollowUpForm
        followUpOn={request.followUpOn}
        lastDay={lastDay({ date, openUntil })}
        {today}
        error={errors.followUpOn}
        onclose={closeFollowUp}
      />
    {/if}
    {#if errors._}
      <Message tone="danger">{errors._}</Message>
    {/if}
    {#if open && allowed("edit")}
      <div class="grid gap-2 sm:flex sm:flex-wrap *:[form]:grid">
        {#if venueMaySayYes({ status, date, openUntil }, today)}
          <Button variant="primary" size="md" onclick={() => (accepting = true)}>
            {$content.venueYes[place.kind]}
          </Button>
        {/if}
        {#if followable}
          <form method="POST" action="?/followedUp" {@attach enhance(submitting)}>
            <Button type="submit" size="md" loading={pending}>{$content.followedUp}</Button>
          </form>
        {/if}
        <Button variant="danger" size="md" onclick={() => (closing = true)}>
          {$content.close}
        </Button>
      </div>
      <CloseRequestDialog bind:open={closing} kind={place.kind} />
      <VenueYesDialog
        bind:open={accepting}
        {place}
        {date}
        {openUntil}
        {today}
        {availability}
        {options}
        {engineerOpen}
        {houseEngineer}
      />
    {:else if !open}
      <div class="flex flex-wrap items-center justify-between gap-3 text-sm">
        <p>{$content.tellVenue[place.kind]}</p>
        {#if allowed("edit")}
          <form method="POST" action="?/venueTold" {@attach enhance(submitting)}>
            <Button type="submit" size="md" loading={pending}>
              {$content.venueTold[place.kind]}
            </Button>
          </form>
        {/if}
      </div>
    {/if}
  </CardBody>
</Card>
