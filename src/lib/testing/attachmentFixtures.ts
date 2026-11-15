import { faker } from "@faker-js/faker";

import { attachmentSchema } from "#lib/attachment/attachment.types.js";
import type { Attachment } from "#lib/attachment/attachment.types.js";
import { attachmentKinds } from "#lib/enums.js";

export function buildAttachment(overrides: Partial<Attachment> = {}): Attachment {
  return attachmentSchema.parse({
    id: faker.string.uuid(),
    name: `${faker.system.fileName({ extensionCount: 0 })}.pdf`,
    kind: faker.helpers.arrayElement(attachmentKinds),
    mimeType: "application/pdf",
    size: faker.number.int({ min: 1024, max: 5 * 1024 * 1024 }),
    uploadedBy: faker.person.firstName(),
    createdAt: faker.date.recent(),
    ...overrides,
  });
}
