import type { CaughtError } from "@sveltejs/kit/hooks";
import { getIntlayer } from "intlayer";

import type { Locale } from "#lib/i18n/locale.js";

export function errorBody(caught: CaughtError, locale: Locale): { message: string } | undefined {
  if (caught.kind === "app") {
    return undefined;
  }
  const status = caught.kind === "unknown" ? 500 : caught.error.status;
  const texts = getIntlayer("messages", locale);
  if (status === 404) {
    return { message: texts.notFound.page };
  }
  return { message: status < 500 ? texts.errors.invalidRequest : texts.errors.unexpected };
}
