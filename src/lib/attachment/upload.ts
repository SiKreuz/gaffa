import { deserialize } from "$app/forms";
import type { ActionResult } from "$app/forms";
import { z } from "zod";

export type UploadResult =
  | { type: "success" | "redirect" | "error" }
  | { type: "failure"; data?: unknown };

export type SendUpload = (body: FormData) => Promise<UploadResult>;

export async function postUpload(body: FormData): Promise<ActionResult | UploadResult> {
  try {
    const response = await fetch("?/uploadFiles", {
      method: "POST",
      body,
      headers: { "x-sveltekit-action": "true" },
    });
    const isAction = response.headers.get("content-type")?.startsWith("application/json") ?? false;
    return isAction ? deserialize(await response.text()) : { type: "error" };
  } catch {
    return { type: "error" };
  }
}

const failureSchema = z.object({ errors: z.record(z.string(), z.string()) });

export function uploadError(result: UploadResult): string | undefined {
  if (result.type !== "failure") {
    return undefined;
  }
  const parsed = failureSchema.safeParse(result.data);
  return parsed.success ? (parsed.data.errors.file ?? parsed.data.errors._) : undefined;
}
