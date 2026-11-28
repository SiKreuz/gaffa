<script lang="ts">
  import { resolve } from "$app/paths";
  import Badge from "@gaffa/ui/Badge.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import { Guitar, MapPin } from "@lucide/svelte";

  import type { ContactAssignment } from "../contact.types";

  let { owner }: { owner: ContactAssignment } = $props();

  const href = $derived(
    owner.kind === "act"
      ? resolve("/acts/[id]", { id: owner.id })
      : resolve("/venues/[id]", { id: owner.id }),
  );
</script>

<Link {href} variant="quiet">
  <Badge tone="neutral">
    {#if owner.kind === "act"}<Guitar />{:else}<MapPin />{/if}
    {owner.name}
  </Badge>
</Link>
