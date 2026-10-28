import { z } from "zod";

import {
  accommodationTypes,
  backlineProviders,
  dealTypes,
  gigStatuses,
  gigTypes,
  invoiceStatuses,
  keys,
  roles,
  timetableKinds,
} from "./labels";

function parseJson(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

export const text = (max: number) => z.string().trim().max(max).default("");
export const required = (message: string, max = 200) =>
  z.string({ error: message }).trim().min(1, message).max(max);
const time = z
  .string()
  .trim()
  .regex(/^(?:[01]\d|2[0-3]):[0-5]\d$|^$/u, "Ungültige Uhrzeit")
  .default("");
const flag = z
  .string()
  .default("")
  .transform((value) => (value === "" ? 0 : 1));
export const checkbox = z
  .string()
  .default("")
  .transform((value) => value !== "");
export const number = z
  .string()
  .default("")
  .transform((value) => value.trim())
  .transform((value) => (value === "" ? null : Number(value.replace(",", "."))))
  .pipe(z.number({ error: "Keine gültige Zahl" }).min(0, "Darf nicht negativ sein").nullable());
export const integer = number.pipe(z.number().int("Ganze Zahl angeben").nullable());
export const requiredNumber = (fallback: number) => number.transform((value) => value ?? fallback);
export const jsonList = <T extends z.ZodType>(item: T) =>
  z.string().default("[]").transform(parseJson).pipe(z.array(item));
const flagValue = z.literal([0, 1]);
export const oneOf = <K extends string>(labels: Record<K, string>) => z.enum(keys(labels));
const optionalId = z
  .string()
  .default("")
  .transform((value) => (value === "" ? null : value));
const isoDate = z.iso.date({ error: "Bitte ein Datum angeben" });

export const newGigSchema = z
  .object({
    title: text(200),
    date: isoDate,
    status: oneOf(gigStatuses),
    venueName: text(200),
  })
  .refine((gig) => gig.title !== "" || gig.venueName !== "", {
    message: "Bitte Venue oder Namen angeben",
    path: ["venueName"],
  });

export const gigBasicsSchema = z.object({
  title: required("Bitte einen Namen angeben"),
  date: isoDate,
  status: oneOf(gigStatuses),
  type: oneOf(gigTypes),
  venueId: optionalId,
  tourId: optionalId,
  notes: text(5000),
});

export const tourSchema = z.object({
  name: required("Bitte einen Namen angeben"),
});

const timetableEntry = z.object({
  kind: oneOf(timetableKinds),
  start: time,
  end: time,
  label: text(200),
  fixed: flagValue,
});

export const timetableSchema = z.object({ entries: jsonList(timetableEntry) });

const supportAct = z.object({
  name: required("Name fehlt"),
  link: text(500),
  contact: text(500),
  stageTime: time,
  sharesBackline: flagValue,
});

export const supportActsSchema = z.object({ acts: jsonList(supportAct) });

export const houseEngineer = "haus";

const backlineItem = z.object({
  name: required("Bezeichnung fehlt"),
  provider: oneOf(backlineProviders),
  note: text(500),
});

export const techSchema = z
  .object({
    soundEngineer: z.string().default(""),
    riderSent: flag,
    stagePlotSent: flag,
    inputListSent: flag,
    techNotes: text(5000),
    backline: jsonList(backlineItem),
  })
  .transform(({ soundEngineer, ...tech }) => ({
    ...tech,
    soundEngineerId: soundEngineer === "" || soundEngineer === houseEngineer ? null : soundEngineer,
    houseEngineer: soundEngineer === houseEngineer ? 1 : 0,
  }));

const percent = number.pipe(z.number().max(100, "Höchstens 100 %").nullable());
const presaleLink = z.object({
  label: text(100),
  url: z
    .string()
    .trim()
    .pipe(z.url({ error: "Ungültiger Link" })),
});

export const dealSchema = z.object({
  dealType: oneOf(dealTypes),
  fee: number,
  doorPercent: percent,
  costs: number,
  rent: number,
  deposit: number,
  ticketPresale: number,
  ticketDoor: number,
  expectedAttendance: integer,
  invoiceStatus: oneOf(invoiceStatuses),
  gemaReported: flag,
  dealNotes: text(5000),
  presaleLinks: jsonList(presaleLink),
});

export const travelSchema = z.object({
  distanceKm: number,
  durationMin: integer,
  returnKm: number,
  returnMin: integer,
  people: integer,
  petrolPrice: number,
  dieselPrice: number,
  tolls: number,
  carIds: jsonList(z.string()),
});

export const soundEngineerSchema = z.object({
  name: required("Bitte einen Namen angeben", 100),
  phone: text(100),
  email: text(200),
});

export const hospitalitySchema = z.object({
  catering: flag,
  drinks: text(500),
  buyout: number,
  hospitalityNotes: text(5000),
});

export const accommodationSchema = z.object({
  accommodationType: oneOf(accommodationTypes),
  accommodationName: text(200),
  accommodationAddress: text(500),
  accommodationLink: text(500),
  beds: integer,
  checkIn: time,
  breakfast: flag,
  accommodationPaid: flag,
  accommodationNotes: text(5000),
});

export const linkContactSchema = z.object({
  contactId: required("Bitte einen Kontakt wählen"),
  role: text(100),
});

export const venueSchema = z.object({
  name: required("Bitte einen Namen angeben"),
  address: text(500),
  city: text(200),
  capacity: integer,
  website: text(500),
  loadIn: text(2000),
  stage: text(500),
  notes: text(5000),
});

export const contactSchema = z.object({
  name: required("Bitte einen Namen angeben"),
  company: text(200),
  phone: text(100),
  email: text(200),
  notes: text(5000),
});

export const userChangeSchema = z.object({
  id: required("Benutzer fehlt"),
  role: oneOf(roles).optional(),
  active: z.enum(["0", "1"]).transform(Number).optional(),
});

type Schema = z.ZodType<Record<string, unknown>>;

export type FormResult<T> =
  | { success: true; data: T }
  | { success: false; errors: Record<string, string>; values: Record<string, string> };

export function parseForm<S extends Schema>(
  schema: S,
  formData: FormData,
): FormResult<z.output<S>> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData) {
    if (typeof value === "string") values[key] = value;
  }
  const result = schema.safeParse(values);
  if (result.success) return { success: true, data: result.data };
  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const [key] = issue.path;
    if (typeof key === "string" && !(key in errors)) errors[key] = issue.message;
  }
  return { success: false, errors, values };
}
