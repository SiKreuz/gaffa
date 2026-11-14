import { z } from "zod";

import { contactRoles } from "#lib/enums.js";
import type { ContactRole } from "#lib/enums.js";
import { jsonList, oneOf, required, text } from "#lib/forms.js";

const contactRole = oneOf(contactRoles);

function knownRoles(list: unknown[]): ContactRole[] {
  const known = list.flatMap((item) => {
    const role = contactRole.safeParse(item);
    return role.success ? [role.data] : [];
  });
  return [...new Set(known)];
}

export const roles = jsonList(z.unknown()).transform(knownRoles);

export const contactInputSchema = z.object({
  name: required("nameRequired"),
  phone: text(100),
  email: text(200),
  notes: text(5000),
  roles,
});

export type ContactInput = z.output<typeof contactInputSchema>;
