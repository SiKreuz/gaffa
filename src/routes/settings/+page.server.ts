import { fail } from "@sveltejs/kit";

import { parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { invalid, notFound, postedId } from "#lib/server/forms.js";
import { getSettings, updateSettings } from "#lib/settings/server/settings.service.js";
import { settingsInputSchema } from "#lib/settings/settings.schema.js";
import {
  archiveSoundEngineer,
  createSoundEngineer,
  listSoundEngineers,
  updateSoundEngineer,
} from "#lib/tech/server/soundEngineer.service.js";
import { soundEngineerInputSchema } from "#lib/tech/soundEngineer.schema.js";
import { carInputSchema } from "#lib/travel/car.schema.js";
import { createCar, deleteCar, listCars, updateCar } from "#lib/travel/server/car.service.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => {
  const db = getDb();
  return {
    settings: await getSettings(db),
    cars: await listCars(db),
    soundEngineers: await listSoundEngineers(db),
  };
};

export const actions: Actions = {
  settings: async ({ request }) => {
    const result = parseForm(settingsInputSchema, await request.formData());
    if (!result.success) return fail(400, invalid(result, "settings"));
    await updateSettings(getDb(), result.data);
    return { section: "settings", success: true as const };
  },
  createCar: async ({ request }) => {
    const result = parseForm(carInputSchema, await request.formData());
    if (!result.success) return fail(400, invalid(result, "new"));
    await createCar(getDb(), result.data);
    return { section: "new", success: true as const };
  },
  updateCar: async ({ request }) => {
    const formData = await request.formData();
    const id = postedId(formData);
    const result = parseForm(carInputSchema, formData);
    if (!result.success) return fail(400, invalid(result, id));
    if (!(await updateCar(getDb(), id, result.data))) notFound("car");
    return { section: id, success: true as const };
  },
  deleteCar: async ({ request }) => {
    const id = postedId(await request.formData());
    await deleteCar(getDb(), id);
    return { section: "delete", success: true as const };
  },
  createSoundEngineer: async ({ request }) => {
    const result = parseForm(soundEngineerInputSchema, await request.formData());
    if (!result.success) return fail(400, invalid(result, "newEngineer"));
    await createSoundEngineer(getDb(), result.data);
    return { section: "newEngineer", success: true as const };
  },
  updateSoundEngineer: async ({ request }) => {
    const formData = await request.formData();
    const id = postedId(formData);
    const result = parseForm(soundEngineerInputSchema, formData);
    if (!result.success) return fail(400, invalid(result, id));
    const updated = await updateSoundEngineer(getDb(), id, result.data);
    if (!updated) notFound("soundEngineer");
    return { section: id, success: true as const };
  },
  archiveSoundEngineer: async ({ request }) => {
    const id = postedId(await request.formData());
    await archiveSoundEngineer(getDb(), id);
    return { section: "archive", success: true as const };
  },
};
