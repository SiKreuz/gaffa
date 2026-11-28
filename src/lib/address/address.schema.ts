import { z } from "zod";

import { validationMessage } from "#lib/forms.js";

type PostedAddress = { line: string; lat: number | null; lon: number | null };

const notPicked = validationMessage("addressNotPicked");

const coordinate = (limit: number) =>
  z
    .string()
    .default("")
    .transform((value) => value.trim())
    .transform((value) => (value === "" ? null : Number(value)))
    .pipe(z.number({ error: notPicked }).min(-limit, notPicked).max(limit, notPicked).nullable());

export const latitude = coordinate(90);
export const longitude = coordinate(180);

export const pickedIssue = { message: notPicked };

export function picked({ line, lat, lon }: PostedAddress): boolean {
  return line === "" || (lat !== null && lon !== null);
}
