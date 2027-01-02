<script lang="ts">
  import Select from "@gaffa/ui/Select.svelte";
  import { Merge } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import { enhance } from "#lib/enhance.js";
  import type { UserId } from "#lib/ids.js";

  import { becomesCrew } from "../merge";
  import type { User } from "../user.types";

  let { engineer, accounts }: { engineer: User; accounts: User[] } = $props();

  const content = useIntlayer("MergeIntoAccount");
  let accountId = $state<UserId | "">("");
  const chosen = $derived(accounts.find((account) => account.id === accountId));
  const displayName = (user: User) => user.name || user.email;
</script>

{#if accounts.length === 0}
  <span class="text-xs text-muted">{$content.noAccounts}</span>
{:else}
  <form method="POST" action="?/merge" {@attach enhance()} class="flex items-center gap-2">
    <input type="hidden" name="engineerId" value={engineer.id} />
    <Select
      name="accountId"
      size="sm"
      class="w-44"
      aria-label={$content.account}
      bind:value={accountId}
    >
      <option value="">{$content.choose}</option>
      {#each accounts as account (account.id)}
        <option value={account.id}>{displayName(account)}</option>
      {/each}
    </Select>
    {#if chosen}
      {const account = $derived(displayName(chosen))}
      <ConfirmButton
        message={[
          $content.confirm({ engineer: engineer.name, account }).value,
          ...(becomesCrew(chosen)
            ? [$content.becomesCrew({ account }).value, $content.crewLoses({ name: account }).value]
            : []),
        ].join(" ")}
        label={$content.merge.value}
        destructive={false}
      >
        <Merge class="size-4" />
      </ConfirmButton>
    {/if}
  </form>
{/if}
