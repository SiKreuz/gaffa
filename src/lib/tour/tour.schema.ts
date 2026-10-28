import { z } from "zod";

import { required } from "#lib/forms.js";

export const tourInputSchema = z.object({
  name: required("Bitte einen Namen angeben"),
});

export type TourInput = z.output<typeof tourInputSchema>;
