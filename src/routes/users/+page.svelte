<script lang="ts">
  import { enhance } from "$app/forms";
  import Badge from "@gaffa/ui/Badge.svelte";
  import Button from "@gaffa/ui/Button.svelte";
  import Card from "@gaffa/ui/Card.svelte";
  import Message from "@gaffa/ui/Message.svelte";
  import PageTitle from "@gaffa/ui/PageTitle.svelte";
  import Select from "@gaffa/ui/Select.svelte";
  import { ExternalLink, Trash2, Undo2 } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import { roles } from "#lib/enums.js";
  import { useLocale } from "#lib/i18n/context.js";
  import { intlLocale } from "#lib/i18n/locale.js";
  import MemberAvatar from "#lib/user/components/MemberAvatar.svelte";
  import MergeIntoAccount from "#lib/user/components/MergeIntoAccount.svelte";
  import { mergeTargets } from "#lib/user/merge.js";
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
  <form method="POST" action={user.hasAccount ? "?/delete" : "?/removeWithoutAccount"} use:enhance>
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
      <Button href={data.identityProvider} external
        ><ExternalLink />
        {$content.invite}</Button
      >
    {/if}
  </div>
  <p class="text-sm text-muted">
    {$content.intro}
  </p>
  {#if form?.errors?._}<Message tone="danger">{form.errors._}</Message>{/if}

  <Card divided>
    {#each data.users as user (user.id)}
      {@const self = user.id === data.user?.id}
      <div class="flex flex-wrap items-center gap-4 px-5 py-3.5">
        <MemberAvatar member={user} class={user.deleted ? "opacity-50" : undefined} />
        <div class="min-w-0 flex-1">
          <div class={["truncate font-medium", user.deleted && "text-muted line-through"]}>
            {user.name || user.email}{#if self}{" "}{$content.you}{/if}
          </div>
          <div class="truncate text-xs text-muted">
            {#if user.hasAccount}
              {user.email} · {$content.lastLogin({ date: lastLogin(user.lastLoginAt) })}
            {:else}
              {$content.noAccountHint}
            {/if}
          </div>
        </div>
        {#if self}
          <Badge>{$content.role[user.role]}</Badge>
        {:else if user.deleted}
          <Badge>{$content.removed}</Badge>
          <form method="POST" action="?/restore" use:enhance>
            <input type="hidden" name="id" value={user.id} />
            <Button type="submit" size="md"><Undo2 />{$content.restore}</Button>
          </form>
        {:else if !user.hasAccount}
          <Badge>{$content.noAccount}</Badge>
          <MergeIntoAccount engineer={user} {accounts} />
          {@render remove(user)}
        {:else}
          <form method="POST" action="?/change" use:enhance class="flex items-center gap-2">
            <input type="hidden" name="id" value={user.id} />
            <Select
              name="role"
              size="sm"
              class="w-36"
              aria-label={$content.roleLabel}
              value={user.role}
              onchange={(event: Event & { currentTarget: HTMLSelectElement }) =>
                event.currentTarget.form?.requestSubmit()}
            >
              {#each roles as role (role)}
                <option value={role}>{$content.role[role]}</option>
              {/each}
            </Select>
          </form>
          {@render remove(user)}
        {/if}
      </div>
    {/each}
  </Card>
</div>
