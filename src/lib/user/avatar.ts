import { resolve } from "$app/paths";

import type { Member } from "./user.types";

export function avatarSrc({ id, avatarVersion }: Pick<Member, "id" | "avatarVersion">) {
  return avatarVersion === null ? null : `${resolve("/avatars/[id]", { id })}?v=${avatarVersion}`;
}
