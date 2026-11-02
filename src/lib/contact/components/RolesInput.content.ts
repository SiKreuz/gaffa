import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../../enums.content";

export default {
  key: "RolesInput",
  content: {
    role: t({ de: "Rolle", en: "Role" }),
    addRole: t({ de: "Rolle hinzufügen", en: "Add role" }),
    removeRole: insert(t({ de: "{{role}} entfernen", en: "Remove {{role}}" })),
    contactRole: enumsContent.content.contactRole,
  },
} satisfies Dictionary;
