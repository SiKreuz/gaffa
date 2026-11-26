import type { ActionResult } from "$app/forms";
import { z } from "zod";

import { postAction } from "#lib/actions.js";

export type UploadResult =
  | { type: "success" | "redirect" | "error" }
  | { type: "failure"; data?: unknown };

export type SendUpload = (body: FormData) => Promise<UploadResult>;

export function postUpload(body: FormData): Promise<ActionResult | UploadResult> {
  return postAction("?/uploadFiles", body);
}

const failureSchema = z.object({ errors: z.record(z.string(), z.string()) });

export function uploadError(result: UploadResult): string | undefined {
  if (result.type !== "failure") {
    return undefined;
  }
  const parsed = failureSchema.safeParse(result.data);
  return parsed.success ? (parsed.data.errors.file ?? parsed.data.errors._) : undefined;
}
