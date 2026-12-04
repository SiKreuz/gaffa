import type { Locale } from "#lib/i18n/locale.js";
import type { Auth } from "#lib/user/user.types.js";

declare global {
  namespace App {
    interface Locals {
      user: Auth["user"] | null;
      session: Auth["session"] | null;
      locale: Locale;
    }
    interface PageState {
      q?: string;
    }
    interface PageData {
      user: Auth["user"] | null;
      locale: Locale;
    }
  }
}
