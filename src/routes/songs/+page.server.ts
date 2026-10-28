import { fail } from "@sveltejs/kit";

import { parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { createSong, deleteSong, listSongs, updateSong } from "#lib/song/server/song.service.js";
import { songInputSchema } from "#lib/song/song.schema.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => ({ songs: await listSongs(getDb()) });

const songId = (formData: FormData) => {
  const id = formData.get("id");
  return typeof id === "string" ? id : "";
};

export const actions: Actions = {
  create: async ({ request }) => {
    const result = parseForm(songInputSchema, await request.formData());
    if (!result.success) return fail(400, { form: "new", ...result });
    await createSong(getDb(), result.data);
    return { form: "new", success: true as const };
  },
  update: async ({ request }) => {
    const formData = await request.formData();
    const id = songId(formData);
    const result = parseForm(songInputSchema, formData);
    if (!result.success) return fail(400, { form: id, ...result });
    await updateSong(getDb(), id, result.data);
    return { form: id, success: true as const };
  },
  delete: async ({ request }) => {
    await deleteSong(getDb(), songId(await request.formData()));
    return { form: "delete", success: true as const };
  },
};
