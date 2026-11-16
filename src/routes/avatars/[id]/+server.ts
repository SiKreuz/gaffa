import { fileResponse } from "#lib/attachment/server/fileResponse.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { notFound } from "#lib/server/forms.js";
import { openAvatar } from "#lib/user/server/avatar.service.js";

import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ params }) => {
  const avatar = await openAvatar(getDb(), config.dataDir, params.id);
  if (!avatar) {
    notFound("user");
  }
  return fileResponse(
    avatar.file,
    { name: "avatar", mimeType: avatar.type },
    false,
    "private, max-age=31536000, immutable",
  );
};
