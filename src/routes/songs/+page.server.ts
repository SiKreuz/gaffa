import { fail } from "@sveltejs/kit";

import { parseForm } from "#lib/forms.js";
import { songIdSchema } from "#lib/ids.js";
import { getDb } from "#lib/server/context.js";
import { invalid, notFound, postedId } from "#lib/server/forms.js";
import { createSong, deleteSong, listSongs, updateSong } from "#lib/song/server/song.service.js";
import { songInputSchema } from "#lib/song/song.schema.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => ({ songs: await listSongs(getDb()) });

export const actions: Actions = {
  create: async ({ request }) => {
    const result = parseForm(songInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "new"));
    }
    await createSong(getDb(), result.data);
    return { section: "new", success: true as const };
  },
  update: async ({ request }) => {
    const formData = await request.formData();
    const id = postedId(songIdSchema, formData);
    const result = parseForm(songInputSchema, formData);
    if (!result.success) {
      return fail(400, invalid(result, id));
    }
    if (!(await updateSong(getDb(), id, result.data))) {
      notFound("song");
    }
    return { section: id, success: true as const };
  },
  delete: async ({ request }) => {
    const id = postedId(songIdSchema, await request.formData());
    await deleteSong(getDb(), id);
    return { section: "delete", success: true as const };
  },
};
