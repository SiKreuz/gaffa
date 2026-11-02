import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

export default {
  key: "ContactFields",
  content: {
    name: commonContent.content.name,
    phone: commonContent.content.phone,
    email: t({ de: "E-Mail", en: "Email" }),
    roles: t({ de: "Rollen", en: "Roles" }),
    notes: commonContent.content.notes,
  },
} satisfies Dictionary;
