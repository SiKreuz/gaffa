<script lang="ts">
  import Badge from "@gaffa/ui/Badge.svelte";
  import { untrack } from "svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { quickCreateAt } from "#lib/actions.js";
  import EntityPicker from "#lib/components/EntityPicker.svelte";
  import type { CrewReply } from "#lib/gig/crewOffer.types.js";
  import { userIdSchema } from "#lib/ids.js";
  import type { UserId } from "#lib/ids.js";
  import { withCreated } from "#lib/quickCreate.js";
  import type { Created, QuickCreate } from "#lib/quickCreate.js";
  import type { Member } from "#lib/user/user.types.js";

  import { byAnswer } from "../tech";

  const house = "house";

  type Person = Pick<Member, "id" | "name">;
  type Choice = { id: UserId | typeof house; name: string; detail?: string };

  let {
    crew,
    picked = [],
    replies = [],
    houseEngineer = false,
    quickCreate = quickCreateAt("?/createEngineer", userIdSchema),
  }: {
    crew: Member[];
    picked?: UserId[];
    replies?: CrewReply[];
    houseEngineer?: boolean;
    quickCreate?: QuickCreate<UserId>;
  } = $props();

  const content = useIntlayer("EngineerPicker");

  let chosen = $state(untrack(() => picked));
  let byHouse = $state(untrack(() => houseEngineer && picked.length === 0));
  let created: Created<UserId>[] = $state([]);
  let picker: HTMLDivElement;

  const people = $derived(withCreated<Person>(crew, created));
  const houseChoice: Choice = $derived({ id: house, name: $content.houseEngineer.value });
  const replied: Choice[] = $derived(
    byAnswer(people, replies).map(({ id, name, answer }) => ({
      id,
      name,
      detail: answer === undefined ? undefined : $content.reply[answer ?? "none"].value,
    })),
  );
  const entities: Choice[] = $derived([houseChoice, ...replied]);
  const shown: Choice[] = $derived(
    byHouse ? [houseChoice] : people.filter((person) => chosen.includes(person.id)),
  );

  const placeholder = $derived.by(() => {
    if (byHouse) {
      return $content.insteadPlaceholder.value;
    }
    return (chosen.length > 0 ? $content.addPlaceholder : $content.placeholder).value;
  });

  const cant = (id: Choice["id"]) =>
    replies.some((reply) => reply.id === id && reply.answer === "no");

  async function create(fields: Record<string, string>) {
    const result = await quickCreate(fields);
    if (result.ok) {
      created.push(result.created);
    }
    return result;
  }

  function pick(id: Choice["id"] | null) {
    if (id === null) {
      return;
    }
    byHouse = id === house;
    chosen = id === house ? [] : [...chosen, id];
  }

  function remove(id: Choice["id"]) {
    byHouse = false;
    chosen = chosen.filter((other) => other !== id);
    picker.querySelector<HTMLElement>("[aria-expanded]")?.focus();
  }
</script>

<div bind:this={picker} class="flex flex-col gap-2">
  {#if shown.length > 0}
    <ul aria-label={$content.picked.value} class="flex flex-wrap gap-2">
      {#each shown as person (person.id)}
        <li class="min-w-0">
          <Badge
            size="md"
            tone={cant(person.id) ? "danger" : undefined}
            removeLabel={$content.removePerson({ name: person.name }).value}
            onremove={() => remove(person.id)}
          >
            {person.name}{cant(person.id) ? ` · ${$content.reply.no.value}` : ""}
          </Badge>
        </li>
      {/each}
    </ul>
  {/if}
  <EntityPicker
    {entities}
    exclude={byHouse ? [house] : chosen}
    bind:value={() => null, pick}
    quickCreate={create}
    {placeholder}
    searchLabel={$content.search}
    emptyText={$content.empty}
    title={$content.title}
    createLabel={(query: string) => $content.createLabel({ query }).value}
    createTitle={$content.createTitle}
    createHint={$content.createHint}
  />
  <input type="hidden" name="soundEngineers" value={JSON.stringify(chosen)} />
  <input type="hidden" name="houseEngineer" value={byHouse ? "on" : ""} />
</div>
