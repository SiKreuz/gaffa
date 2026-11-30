import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "#lib/enums.content.js";

export default {
  key: "RolePicker",
  content: {
    roles: insert(t({ de: "Rollen von {{name}}", en: "Roles of {{name}}" })),
    role: enumsContent.content.role,
  },
} satisfies Dictionary;
