<script lang="ts">
  import Badge from "@gaffa/ui/Badge.svelte";
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import { ExternalLink, Trash2, Undo2 } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import { enhance } from "#lib/enhance.js";
  import { useLocale } from "#lib/i18n/context.js";
  import { intlLocale } from "#lib/i18n/locale.js";
  import MemberAvatar from "#lib/user/components/MemberAvatar.svelte";
  import MergeIntoAccount from "#lib/user/components/MergeIntoAccount.svelte";
  import RolePicker from "#lib/user/components/RolePicker.svelte";
  import { mergeTargets } from "#lib/user/merge.js";
  import { shownRoles } from "#lib/user/roles.js";
  import type { User } from "#lib/user/user.types.js";

  let { data, form } = $props();

  const accounts = $derived(mergeTargets(data.users));

  const content = useIntlayer("UsersPage");
  const locale = useLocale();

  const lastLogin = (date: Date) =>
    date.toLocaleDateString(intlLocale(locale.current), {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
</script>

{#snippet remove(user: User)}
  <form
    method="POST"
    action={user.hasAccount ? "?/delete" : "?/removeWithoutAccount"}
    {@attach enhance()}
  >
    <input type="hidden" name="id" value={user.id} />
    <ConfirmButton
      message={user.hasAccount
        ? $content.removeConfirm({ name: user.name || user.email }).value
        : $content.removeWithoutAccountConfirm({ name: user.name }).value}
      label={$content.remove}
    >
      <Trash2 class="size-4" />
    </ConfirmButton>
  </form>
{/snippet}

<svelte:head>
  <title>{$content.title} · Gaffa</title>
</svelte:head>

<div class="flex flex-col gap-6">
  <div class="flex flex-wrap items-center justify-between gap-4">
    <PageTitle>{$content.title}</PageTitle>
    {#if data.identityProvider}
      <Button href={data.identityProvider} external>
        <ExternalLink />
        {$content.invite}
      </Button>
    {/if}
  </div>
  <details class="max-w-prose text-sm text-muted">
    <summary class="cursor-pointer py-2 font-medium text-text">{$content.howRoles}</summary>
    <p>{$content.intro}</p>
  </details>
  {#if form?.errors?._}<Message tone="danger">{form.errors._}</Message>{/if}

  <Card divided>
    {#each data.users as user (user.id)}
      {const self = $derived(user.id === data.user?.id)}
      <div
        class="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-2 px-5 py-3.5 sm:flex sm:flex-wrap"
      >
        <MemberAvatar member={user} class={user.deleted ? "opacity-50" : undefined} />
        <div class="min-w-0 flex-1">
          <div class={["font-medium", user.deleted && "text-muted line-through"]}>
            {user.name || user.email}{#if self}{" "}{$content.you}{/if}
          </div>
          <div class="text-xs wrap-anywhere text-muted">
            {#if user.hasAccount}
              {user.email} · {$content.lastLogin({ date: lastLogin(user.lastLoginAt) })}
            {:else}
              {$content.noAccountHint}
            {/if}
          </div>
        </div>
        <div class="col-start-2 flex flex-wrap items-center gap-2 sm:gap-4">
          {#if self}
            {#each shownRoles(user.roles) as role (role)}<Badge>{$content.role[role]}</Badge>{/each}
          {:else if user.deleted}
            <Badge>{$content.removed}</Badge>
            <form method="POST" action="?/restore" {@attach enhance()}>
              <input type="hidden" name="id" value={user.id} />
              <Button type="submit" size="md"><Undo2 />{$content.restore}</Button>
            </form>
          {:else if !user.hasAccount}
            <Badge>{$content.noAccount}</Badge>
            <MergeIntoAccount engineer={user} {accounts} />
            {@render remove(user)}
          {:else}
            <RolePicker {user} />
            {@render remove(user)}
          {/if}
        </div>
      </div>
    {/each}
  </Card>
</div>
