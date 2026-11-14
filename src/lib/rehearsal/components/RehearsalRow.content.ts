import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../../common.content";

export default {
  key: "RehearsalRow",
  content: {
    cancelled: t({ de: "Abgesagt", en: "Cancelled" }),
    editRehearsal: insert(
      t({ de: "Probe am {{date}} bearbeiten", en: "Edit rehearsal on {{date}}" }),
    ),
    cancelRehearsal: t({ de: "Probe absagen", en: "Call off rehearsal" }),
    reinstate: t({ de: "Wieder ansetzen", en: "Reinstate" }),
    delete: commonContent.content.delete,
    confirmDelete: insert(
      t({ de: "Probe am {{date}} löschen?", en: "Delete the rehearsal on {{date}}?" }),
    ),
  },
} satisfies Dictionary;
