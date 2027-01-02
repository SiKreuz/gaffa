import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";
import enumsContent from "#lib/enums.content.js";

import userContent from "../user.content";

export default {
  key: "RolePicker",
  content: {
    roles: insert(t({ de: "Rollen von {{name}}", en: "Roles of {{name}}" })),
    role: enumsContent.content.role,
    makeCrewTitle: insert(t({ de: "{{name}} zur Crew machen?", en: "Make {{name}} crew?" })),
    makeCrew: t({ de: "Zur Crew machen", en: "Make crew" }),
    crewLoses: userContent.content.crewLoses,
    cancel: commonContent.content.cancel,
  },
} satisfies Dictionary;
