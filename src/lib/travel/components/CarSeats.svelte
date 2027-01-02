<script lang="ts">
  import AvatarStack from "@gaffa/ui/AvatarStack.svelte";
  import Checkbox from "@gaffa/ui/Checkbox.svelte";
  import IconButton from "@gaffa/ui/IconButton.svelte";
  import type { PopoverTrigger } from "@gaffa/ui/popover.js";
  import Popover from "@gaffa/ui/Popover.svelte";
  import { UserPlus } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { enhance } from "#lib/enhance.js";
  import { guestCandidates, membersWithIds } from "#lib/hospitality/accommodation.js";
  import type { UserId } from "#lib/ids.js";
  import { allowed } from "#lib/user/access.svelte.js";
  import MemberAvatar from "#lib/user/components/MemberAvatar.svelte";
  import type { Member } from "#lib/user/user.types.js";

  import type { CrewCar } from "../car.types";
  import { passengerIds, seatChoice, unseated } from "../seats";
  import type { Passenger } from "../seats";
  import TakeSeat from "./TakeSeat.svelte";

  let {
    cars,
    passengers,
    members,
    coming,
    userId,
  }: {
    cars: CrewCar[];
    passengers: Passenger[];
    members: Member[];
    coming: UserId[];
    userId?: UserId;
  } = $props();

  const content = useIntlayer("CarSeats");

  const seating = $derived(cars.map((car) => ({ guestIds: passengerIds(passengers, car.id) })));
  const candidates = $derived(guestCandidates(members, coming, seating));
  const missing = $derived(membersWithIds(members, unseated(coming, passengers)));
  const carOf = $derived(
    Object.fromEntries(
      passengers.map((passenger) => [
        passenger.userId,
        cars.find((car) => car.id === passenger.carId)?.name ?? "",
      ]),
    ),
  );

  function submitOnChange(event: Event & { currentTarget: HTMLInputElement }) {
    event.currentTarget.form?.requestSubmit();
  }
</script>

{#snippet assign(car: CrewCar, inCar: UserId[])}
  {const label = $derived($content.assign({ car: car.name }).value)}
  <Popover {label}>
    {#snippet trigger(attributes: PopoverTrigger)}
      <IconButton {...attributes} {label} title={label}><UserPlus /></IconButton>
    {/snippet}
    <p class="px-2.5 pt-1.5 pb-1 font-semibold">{label}</p>
    {#if candidates.length === 0}
      <p class="px-2.5 py-1.5 text-muted">{$content.nobody}</p>
    {/if}
    {#each candidates as member (member.id)}
      {const here = $derived(inCar.includes(member.id))}
      {const hint = $derived(here ? undefined : (carOf[member.id] ?? $content.unseatedShort.value))}
      <form
        method="POST"
        action="?/placePassenger"
        {@attach enhance(
          ({ formElement }) =>
            async ({ result, update }) => {
              await update({ reset: false });
              const box = formElement.elements.namedItem("seated");
              if (result.type !== "success" && box instanceof HTMLInputElement) {
                box.checked = inCar.includes(member.id);
              }
            },
          { repeat: true },
        )}
        class="flex items-center justify-between gap-3 rounded-md px-2.5 py-1.5 hover:bg-surface-2"
      >
        <input type="hidden" name="carId" value={car.id} />
        <input type="hidden" name="userId" value={member.id} />
        <Checkbox name="seated" label={member.name} checked={here} onchange={submitOnChange} />
        {#if hint !== undefined}
          <span class={["text-xs", member.id in carOf ? "text-muted" : "text-warning"]}>
            {hint}
          </span>
        {/if}
      </form>
    {/each}
  </Popover>
{/snippet}

{#if cars.length > 0}
  <div class="flex flex-col gap-2">
    <ul class="flex flex-col divide-y divide-border">
      {#each cars as car (car.id)}
        {const inCar = $derived(passengerIds(passengers, car.id))}
        {const riders = $derived(membersWithIds(members, inCar))}
        <li class="flex flex-col gap-2 py-3">
          <div class="flex items-baseline justify-between gap-3">
            <span class="min-w-0 text-sm font-semibold">{car.name}</span>
            <span class="shrink-0 text-xs text-muted tabular-nums">
              {car.seats === null
                ? $content.people({ count: inCar.length })
                : $content.places({ taken: inCar.length, seats: car.seats })}
            </span>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            {#if riders.length > 0}
              <AvatarStack>
                {#each riders as rider (rider.id)}
                  <MemberAvatar member={rider} ringed />
                {/each}
              </AvatarStack>
              <span class="sr-only">
                {$content.ridesHere({ names: riders.map((rider) => rider.name).join(", ") })}
              </span>
            {/if}
            <span class="ml-auto flex flex-wrap items-center justify-end gap-2">
              {#if userId !== undefined}
                <TakeSeat
                  carId={car.id}
                  car={car.name}
                  choice={seatChoice(passengers, car, userId)}
                />
              {/if}
              {#if allowed("logistics")}
                {@render assign(car, inCar)}
              {/if}
            </span>
          </div>
        </li>
      {/each}
    </ul>
    {#if missing.length > 0}
      <p class="text-sm text-warning">
        {$content.unseated({ names: missing.map((member) => member.name).join(", ") })}
      </p>
    {/if}
  </div>
{/if}
