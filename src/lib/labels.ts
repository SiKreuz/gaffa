export const gigStatuses = {
  inquiry: "Anfrage",
  option: "Option",
  confirmed: "Bestätigt",
  contracted: "Vertrag",
  played: "Gespielt",
  cancelled: "Abgesagt",
} as const;

export const gigTypes = {
  club: "Club",
  festival: "Festival",
  private: "Privat",
  support: "Support",
  headliner: "Headliner",
} as const;

export const dealTypes = {
  fixedFee: "Festgage",
  doorDeal: "Türdeal",
  versus: "Garantie vs. Prozent",
  venueRental: "Saalmiete",
  donation: "Hut / Spende",
  unpaid: "Unbezahlt",
} as const;

export const invoiceStatuses = {
  open: "Offen",
  invoiced: "Gestellt",
  paid: "Bezahlt",
} as const;

export const accommodationTypes = {
  none: "Nicht nötig",
  hotel: "Hotel",
  guesthouse: "Pension",
  private: "Privat / Pennplatz",
  promoter: "Veranstalter stellt",
} as const;

export const timetableKinds = {
  departure: "Abfahrt",
  getin: "Get-in",
  setup: "Aufbau",
  soundcheck: "Soundcheck",
  doors: "Einlass",
  support: "Support",
  show: "Show",
  changeover: "Umbau",
  curfew: "Curfew",
  teardown: "Abbau",
  other: "Sonstiges",
} as const;

export const backlineProviders = {
  unclear: "Unklar",
  venue: "Venue stellt",
  band: "Wir bringen",
  support: "Support stellt",
} as const;

export const fuelTypes = {
  diesel: "Diesel",
  petrol: "Benzin",
} as const;

export const roles = {
  admin: "Admin",
  editor: "Bearbeiten",
  viewer: "Nur lesen",
} as const;

export const contactRoles = {
  organizer: "Veranstalter",
  booker: "Booker",
  onSite: "Ansprechpartner vor Ort",
  tech: "Technik",
  promoter: "Promoter",
} as const;

export const rsvpAnswers = {
  yes: "Zusage",
  no: "Absage",
} as const;

export const checklistChecks = {
  deal: "Konditionen eingetragen",
  soundEngineer: "Tontechnik eingetragen",
  times: "Get-in und Show eingetragen",
  accommodation: "Übernachtung ausgewählt",
  travel: "Auto ausgewählt",
  houseContact: "Kontakt mit Rolle „Technik“",
  setlist: "Setlist hat Songs",
  invoice: "Rechnung gestellt oder bezahlt",
  rentPaid: "Rechnung bezahlt",
  gema: "GEMA gemeldet",
} as const;

export const dueUnits = {
  weeksBefore: "Wochen vorher",
  daysBefore: "Tage vorher",
  gigDay: "am Gig-Tag",
  daysAfter: "Tage danach",
  weeksAfter: "Wochen danach",
  none: "ohne Termin",
} as const;

export const checklistQuickDues = {
  weekBefore: "1 Woche vorher",
  threeDaysBefore: "3 Tage vorher",
  dayBefore: "1 Tag vorher",
  gigDay: "am Gig-Tag",
  threeDaysAfter: "3 Tage danach",
  none: "ohne Termin",
} as const;

export const checklistPhases = {
  preparation: "Vorbereitung",
  gigWeek: "Gig-Woche",
  after: "Nach dem Gig",
} as const;

export type GigStatus = keyof typeof gigStatuses;
export type GigType = keyof typeof gigTypes;
export type InvoiceStatus = keyof typeof invoiceStatuses;
export type AccommodationType = keyof typeof accommodationTypes;
export type DealType = keyof typeof dealTypes;
export type BacklineProvider = keyof typeof backlineProviders;
export type TimetableKind = keyof typeof timetableKinds;
export type FuelType = keyof typeof fuelTypes;
export type Role = keyof typeof roles;
export type ContactRole = keyof typeof contactRoles;
export type RsvpAnswer = keyof typeof rsvpAnswers;
export type ChecklistCheck = keyof typeof checklistChecks;
export type DueUnit = keyof typeof dueUnits;
export type ChecklistPhase = keyof typeof checklistPhases;
export type QuickDue = keyof typeof checklistQuickDues;

export const keys = <T extends Record<string, string>>(labels: T) =>
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- Object.keys loses the key type
  Object.keys(labels) as [keyof T & string, ...(keyof T & string)[]];

const isKey = <K extends string>(labels: Record<K, string>, value: string): value is K =>
  Object.hasOwn(labels, value);

export function keyOf<K extends string>(labels: Record<K, string>, value: string): K {
  if (isKey(labels, value)) return value;
  throw new Error(`Unknown value: ${value}`);
}
