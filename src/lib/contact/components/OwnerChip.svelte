<script lang="ts">
  import { resolve } from "$app/paths";
  import Badge from "@gaffa/ui/Badge.svelte";
  import Link from "@gaffa/ui/Link.svelte";
  import { Guitar, MapPin, Tent } from "@lucide/svelte";

  import type { ContactAssignment } from "../contact.types";

  let { owner }: { owner: ContactAssignment } = $props();

  const href = $derived(
    {
      act: () => resolve("/acts/[id]", { id: owner.id }),
      festival: () => resolve("/festivals/[id]", { id: owner.id }),
      venue: () => resolve("/venues/[id]", { id: owner.id }),
    }[owner.kind](),
  );
</script>

<Link {href} variant="quiet">
  <Badge tone="neutral">
    {#if owner.kind === "act"}<Guitar />{:else if owner.kind === "festival"}<Tent />{:else}<MapPin
      />{/if}
    {owner.name}
  </Badge>
</Link>
