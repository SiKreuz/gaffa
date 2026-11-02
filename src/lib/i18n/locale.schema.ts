import { z } from "zod";

import { localeSchema } from "./locale";

export const localeInputSchema = z.object({
  locale: localeSchema,
  redirectTo: z.string().default("/"),
});
