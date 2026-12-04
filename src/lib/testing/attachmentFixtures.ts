import { faker } from "@faker-js/faker/locale/en";

import { attachmentSchema, bandDocumentSchema } from "#lib/attachment/attachment.types.js";
import type { Attachment, BandDocument } from "#lib/attachment/attachment.types.js";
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

export function buildBandDocument(overrides: Partial<BandDocument> = {}): BandDocument {
  return bandDocumentSchema.parse({
    id: faker.string.uuid(),
    title: faker.lorem.words(2),
    kind: faker.helpers.arrayElement(attachmentKinds),
    name: `${faker.system.fileName({ extensionCount: 0 })}.pdf`,
    mimeType: "application/pdf",
    size: faker.number.int({ min: 1024, max: 5 * 1024 * 1024 }),
    version: faker.number.int({ min: 1, max: 5 }),
    onEveryGig: true,
    updatedAt: faker.date.recent(),
    ...overrides,
  });
}
