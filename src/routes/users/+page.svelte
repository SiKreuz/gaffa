<script lang="ts">
  import { enhance } from "$app/forms";
  import { ExternalLink, Trash2 } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import ConfirmButton from "#lib/components/ConfirmButton.svelte";
  import OutboundLink from "#lib/components/OutboundLink.svelte";
  import { useLocale } from "#lib/i18n/context.js";
  import { intlLocale } from "#lib/i18n/locale.js";
  import { keys, roles } from "#lib/labels.js";

  let { data, form } = $props();

  const content = useIntlayer("UsersPage");
  const locale = useLocale();

  const lastLogin = (date: Date) =>
    date.toLocaleDateString(intlLocale(locale.current), {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
</script>

<svelte:head>
  <title>{$content.title} · GigOrga</title>
</svelte:head>

<div class="flex flex-col gap-6">
  <div class="flex flex-wrap items-center justify-between gap-4">
    <h1 class="text-2xl font-semibold tracking-tight">{$content.title}</h1>
    {#if data.identityProvider}
      <OutboundLink href={data.identityProvider} class="btn btn-ghost"
        ><ExternalLink class="size-4" />
        {$content.invite}</OutboundLink
      >
    {/if}
  </div>
  <p class="text-sm text-muted">
    {$content.intro}
  </p>
  {#if form?.errors?._}<p class="text-sm text-danger">{form.errors._}</p>{/if}

  <div class="divide-y divide-border overflow-hidden card">
    {#each data.users as user (user.id)}
      {@const self = user.id === data.user?.id}
      <div class="flex flex-wrap items-center gap-4 px-5 py-3.5">
        <div class="min-w-0 flex-1">
          <div class={["truncate font-medium", !user.active && "text-muted line-through"]}>
            {user.name || user.email}{#if self}{" "}{$content.you}{/if}
          </div>
          <div class="truncate text-xs text-muted">
            {user.email} · {$content.lastLogin({ date: lastLogin(user.lastLoginAt) })}
          </div>
        </div>
        {#if self}
          <span class="chip">{$content.role[user.role]}</span>
        {:else}
          <form method="POST" action="?/change" use:enhance class="flex items-center gap-2">
            <input type="hidden" name="id" value={user.id} />
            <select
              name="role"
              class="h-9 input w-36"
              aria-label={$content.roleLabel}
              value={user.role}
              onchange={(event) => event.currentTarget.form?.requestSubmit()}
            >
              {#each keys(roles) as role (role)}
                <option value={role}>{$content.role[role]}</option>
              {/each}
            </select>
          </form>
          <form method="POST" action="?/change" use:enhance>
            <input type="hidden" name="id" value={user.id} />
            <input type="hidden" name="active" value={user.active ? "0" : "1"} />
            <button type="submit" class="btn h-9 btn-ghost px-3">
              {user.active ? $content.block : $content.activate}
            </button>
          </form>
          <form method="POST" action="?/delete" use:enhance>
            <input type="hidden" name="id" value={user.id} />
            <ConfirmButton
              message={$content.removeConfirm({ name: user.name || user.email })}
              label={$content.remove}
            >
              <Trash2 class="size-4" />
            </ConfirmButton>
          </form>
        {/if}
      </div>
    {/each}
  </div>
</div>
