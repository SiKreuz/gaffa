import { oauthGrantIdSchema } from "#lib/ids.js";
import { mcpResource } from "#lib/oauth/metadata.js";
import { disconnect, listConnections } from "#lib/oauth/server/connection.service.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { postedId, signedInUser } from "#lib/server/forms.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ locals }) => ({
  connections: await listConnections(getDb(), signedInUser(locals).id),
  mcpUrl: mcpResource(config.origin),
});

export const actions: Actions = {
  disconnect: async ({ locals, request }) => {
    const user = signedInUser(locals);
    const id = postedId(oauthGrantIdSchema, await request.formData());
    await disconnect(getDb(), user.id, id);
    return { success: true as const };
  },
};
