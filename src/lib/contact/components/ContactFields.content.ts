import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "ContactFields",
  content: {
    name: t({ de: "Name", en: "Name" }),
    phone: t({ de: "Telefon", en: "Phone" }),
    email: t({ de: "E-Mail", en: "Email" }),
    roles: t({ de: "Rollen", en: "Roles" }),
    notes: t({ de: "Notizen", en: "Notes" }),
  },
} satisfies Dictionary;
