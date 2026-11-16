<script lang="ts">
  import type { AvatarVariants } from "@gaffa/ui/avatar.js";
  import Avatar from "@gaffa/ui/Avatar.svelte";

  import { avatarSrc } from "../avatar";
  import { initials } from "../initials";
  import type { Member } from "../user.types";

  let {
    member,
    ...variants
  }: AvatarVariants & { member: Member & { email?: string }; class?: string } = $props();
</script>

<Avatar {...variants} src={avatarSrc(member)} initials={initials(member.name, member.email)} />
