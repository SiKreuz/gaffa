import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../../enums.content";

export default {
  key: "RolesInput",
  content: {
    roles: t({ de: "Rollen", en: "Roles" }),
    choose: t({ de: "Rollen wählen …", en: "Choose roles …" }),
    contactRole: enumsContent.content.contactRole,
  },
} satisfies Dictionary;
