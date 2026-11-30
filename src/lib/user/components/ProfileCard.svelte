<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import Card from "@gaffa/ui/Card.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import { Camera, ExternalLink, RefreshCw } from "@lucide/svelte";
  import { useIntlayer } from "svelte-intlayer";

  import { refreshPictureSearch } from "../account";
  import { shownRoles } from "../roles";
  import type { AuthUser } from "../user.types";
  import MemberAvatar from "./MemberAvatar.svelte";

  let { user, accountUrl }: { user: AuthUser; accountUrl: string | null } = $props();

  const content = useIntlayer("ProfileCard");
  const refreshAction = $derived(
    `${resolve("/login")}${refreshPictureSearch(page.url.pathname + page.url.search)}`,
  );
</script>

<Card as="section" divided aria-label={$content.signedInAs}>
  <div class="flex items-center gap-4 p-4">
    {#if accountUrl}
      <Link
        href={accountUrl}
        external
        variant="quiet"
        aria-hidden="true"
        tabindex={-1}
        class="relative shrink-0"
      >
        <MemberAvatar member={user} size="lg" />
        <span
          class="absolute -right-0.5 -bottom-0.5 flex size-6 items-center justify-center rounded-full border border-border bg-surface text-text"
        >
          <Camera class="size-3.5" aria-hidden="true" />
        </span>
      </Link>
    {:else}
      <MemberAvatar member={user} size="lg" />
    {/if}
    <span class="flex min-w-0 flex-col">
      <span class="truncate font-semibold">{user.name || user.email}</span>
      <span class="truncate text-sm text-muted"
        >{shownRoles(user.roles)
          .map((role) => $content.role[role])
          .join(", ")} · {user.email}</span
      >
    </span>
  </div>
  {#if accountUrl}
    <Link
      href={accountUrl}
      external
      variant="quiet"
      class="flex min-h-13 items-center gap-3 px-4 font-medium"
    >
      <Camera class="size-5 text-muted" aria-hidden="true" />
      <span class="flex-1">{$content.changePicture}</span>
      <span class="text-sm font-normal text-muted">{$content.pocketId}</span>
      <ExternalLink class="size-4 text-muted" aria-hidden="true" />
    </Link>
    <form method="POST" action={refreshAction}>
      <button
        type="submit"
        class="flex min-h-13 w-full cursor-pointer items-center gap-3 px-4 py-2 text-left font-medium transition-colors hover:text-accent"
      >
        <RefreshCw class="size-5 text-muted" aria-hidden="true" />
        <span class="flex flex-col">
          {$content.refreshPicture}
          <span class="text-sm font-normal text-muted">{$content.refreshPictureHint}</span>
        </span>
      </button>
    </form>
  {/if}
</Card>
