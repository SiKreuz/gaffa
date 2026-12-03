import { z } from "zod";

export type IdSchema = z.ZodType<string, string>;

// Acts made by migration 20261126T0858_lineup_rows_are_acts carry 32 hex digits.
const legacyActId = z.string().regex(/^[\da-f]{32}$/u);
export const actIdSchema = z.union([z.uuid(), legacyActId]).brand<"ActId">();
export type ActId = z.output<typeof actIdSchema>;

export const attachmentIdSchema = z.uuid().brand<"AttachmentId">();
export type AttachmentId = z.output<typeof attachmentIdSchema>;

export const backlineItemIdSchema = z.uuid().brand<"BacklineItemId">();

export const bandDocumentIdSchema = z.uuid().brand<"BandDocumentId">();
export type BandDocumentId = z.output<typeof bandDocumentIdSchema>;

export const carIdSchema = z.uuid().brand<"CarId">();
export type CarId = z.output<typeof carIdSchema>;

export const checklistItemIdSchema = z.uuid().brand<"ChecklistItemId">();
export type ChecklistItemId = z.output<typeof checklistItemIdSchema>;

export const checklistTemplateItemIdSchema = z.uuid().brand<"ChecklistTemplateItemId">();

export const contactIdSchema = z.uuid().brand<"ContactId">();
export type ContactId = z.output<typeof contactIdSchema>;

export const festivalIdSchema = z.uuid().brand<"FestivalId">();
export type FestivalId = z.output<typeof festivalIdSchema>;

export const fileIdSchema = z.uuid().brand<"FileId">();
export type FileId = z.output<typeof fileIdSchema>;

export const gigIdSchema = z.uuid().brand<"GigId">();
export type GigId = z.output<typeof gigIdSchema>;

export const invoiceIdSchema = z.uuid().brand<"InvoiceId">();
export type InvoiceId = z.output<typeof invoiceIdSchema>;

export const ledgerEntryIdSchema = z.uuid().brand<"LedgerEntryId">();
export type LedgerEntryId = z.output<typeof ledgerEntryIdSchema>;

export const lodgingIdSchema = z.uuid().brand<"LodgingId">();
export type LodgingId = z.output<typeof lodgingIdSchema>;

export const oauthClientIdSchema = z.uuid().brand<"OAuthClientId">();
export type OAuthClientId = z.output<typeof oauthClientIdSchema>;

export const oauthGrantIdSchema = z.uuid().brand<"OAuthGrantId">();
export type OAuthGrantId = z.output<typeof oauthGrantIdSchema>;

export const presaleLinkIdSchema = z.uuid().brand<"PresaleLinkId">();

export const rehearsalIdSchema = z.uuid().brand<"RehearsalId">();
export type RehearsalId = z.output<typeof rehearsalIdSchema>;

export const rehearsalSeriesIdSchema = z.uuid().brand<"RehearsalSeriesId">();
export type RehearsalSeriesId = z.output<typeof rehearsalSeriesIdSchema>;

export const setlistEntryIdSchema = z.uuid().brand<"SetlistEntryId">();

export const shareIdSchema = z.uuid().brand<"ShareId">();
export type ShareId = z.output<typeof shareIdSchema>;

export const songIdSchema = z.uuid().brand<"SongId">();
export type SongId = z.output<typeof songIdSchema>;

export const supportActIdSchema = z.uuid().brand<"SupportActId">();

export const timetableEntryIdSchema = z.uuid().brand<"TimetableEntryId">();

export const tourIdSchema = z.uuid().brand<"TourId">();
export type TourId = z.output<typeof tourIdSchema>;

export const userIdSchema = z.uuid().brand<"UserId">();
export type UserId = z.output<typeof userIdSchema>;

export const venueIdSchema = z.uuid().brand<"VenueId">();
export type VenueId = z.output<typeof venueIdSchema>;

export const sessionIdSchema = z.string().brand<"SessionId">();
export type SessionId = z.output<typeof sessionIdSchema>;

export const discordMessageIdSchema = z.string().brand<"DiscordMessageId">();
export type DiscordMessageId = z.output<typeof discordMessageIdSchema>;
