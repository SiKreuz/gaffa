import type { Auth } from "#lib/server/services/sessions.js";

declare global {
  namespace App {
    interface Locals {
      user: Auth["user"] | null;
      session: Auth["session"] | null;
    }
    interface PageData {
      user: Auth["user"] | null;
    }
  }
}
