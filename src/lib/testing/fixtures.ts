import { faker } from "@faker-js/faker";

import { contactSchema, gigContactSchema } from "#lib/contact/contact.types.js";
import type { Contact, GigContact } from "#lib/contact/contact.types.js";
import { gigDealSchema, presaleLinkSchema } from "#lib/deal/deal.types.js";
import type { GigDeal, PresaleLink } from "#lib/deal/deal.types.js";
import { contactRoles } from "#lib/enums.js";
import { crewGigSummarySchema } from "#lib/gig/crewGig.types.js";
import type { CrewGigSummary } from "#lib/gig/crewGig.types.js";
import {
  gigBasicsSchema,
  gigDetailSchema,
  gigSummarySchema,
  supportActSchema,
  timetableEntrySchema,
} from "#lib/gig/gig.types.js";
import type {
  GigBasics,
  GigDetail,
  GigSummary,
  SupportAct,
  TimetableEntry,
} from "#lib/gig/gig.types.js";
import {
  gigAccommodationSchema,
  gigHospitalitySchema,
} from "#lib/hospitality/hospitality.types.js";
import type { GigAccommodation, GigHospitality } from "#lib/hospitality/hospitality.types.js";
import { brandingSchema, settingsSchema } from "#lib/settings/settings.types.js";
import type { Branding, Settings } from "#lib/settings/settings.types.js";
import { backlineItemSchema, gigTechSchema } from "#lib/tech/tech.types.js";
import type { BacklineItem, GigTech } from "#lib/tech/tech.types.js";
import { carSchema } from "#lib/travel/car.types.js";
import type { Car } from "#lib/travel/car.types.js";
import { gigTravelSchema, travelDefaultsSchema } from "#lib/travel/travel.types.js";
import type { GigTravel, TravelDefaults } from "#lib/travel/travel.types.js";
import { memberSchema } from "#lib/user/user.types.js";
import type { Member } from "#lib/user/user.types.js";
import { venueSchema } from "#lib/venue/venue.types.js";
import type { Venue } from "#lib/venue/venue.types.js";

export const buildVenue = (overrides: Partial<Venue> = {}): Venue =>
  venueSchema.parse({
    id: faker.string.uuid(),
    name: faker.company.name(),
    address: faker.location.streetAddress(),
    postalCode: faker.location.zipCode("#####"),
    city: faker.location.city(),
    capacity: faker.number.int({ min: 50, max: 1000 }),
    website: faker.internet.url(),
    loadIn: "",
    stage: "",
    notes: "",
    ...overrides,
  });

export const buildTimetableEntry = (overrides: Partial<TimetableEntry> = {}): TimetableEntry =>
  timetableEntrySchema.parse({
    id: faker.string.uuid(),
    kind: "show",
    start: "21:00",
    end: "",
    label: "",
    fixed: false,
    ...overrides,
  });

export const buildSupportAct = (overrides: Partial<SupportAct> = {}): SupportAct =>
  supportActSchema.parse({
    id: faker.string.uuid(),
    name: faker.music.artist(),
    link: faker.internet.url(),
    contact: faker.person.fullName(),
    stageTime: "20:00",
    sharesBackline: false,
    ...overrides,
  });

export const buildBacklineItem = (overrides: Partial<BacklineItem> = {}): BacklineItem =>
  backlineItemSchema.parse({
    id: faker.string.uuid(),
    name: faker.music.genre(),
    provider: "venue",
    note: "",
    ...overrides,
  });

export const buildPresaleLink = (overrides: Partial<PresaleLink> = {}): PresaleLink =>
  presaleLinkSchema.parse({
    id: faker.string.uuid(),
    label: faker.company.name(),
    url: faker.internet.url(),
    ...overrides,
  });

export const buildContact = (overrides: Partial<Contact> = {}): Contact =>
  contactSchema.parse({
    id: faker.string.uuid(),
    venueId: faker.string.uuid(),
    name: faker.person.fullName(),
    phone: faker.phone.number(),
    email: faker.internet.email(),
    notes: "",
    roles: [faker.helpers.arrayElement(contactRoles)],
    ...overrides,
  });

export const buildGigContact = (overrides: Partial<GigContact> = {}): GigContact =>
  gigContactSchema.parse({
    roles: [faker.helpers.arrayElement(contactRoles)],
    contact: buildContact(),
    ...overrides,
  });

export const buildCar = (overrides: Partial<Car> = {}): Car =>
  carSchema.parse({
    id: faker.string.uuid(),
    name: faker.vehicle.vehicle(),
    consumption: faker.number.float({ min: 5, max: 12, fractionDigits: 1 }),
    fuel: "diesel",
    seats: 5,
    ...overrides,
  });

export const buildGigBasics = (overrides: Partial<GigBasics> = {}): GigBasics =>
  gigBasicsSchema.parse({
    title: faker.music.songName(),
    date: faker.date.future().toISOString().slice(0, 10),
    status: "confirmed",
    type: "club",
    notes: "",
    venueId: null,
    tourId: null,
    answerBy: null,
    ...overrides,
  });

export const buildGigSummary = (overrides: Partial<GigSummary> = {}): GigSummary =>
  gigSummarySchema.parse({
    id: faker.string.uuid(),
    title: faker.music.songName(),
    date: faker.date.future().toISOString().slice(0, 10),
    status: "confirmed",
    answerBy: null,
    invoiceStatus: "open",
    dealType: "fixedFee",
    answers: { yes: 0, total: 4 },
    type: "club",
    venue: { name: faker.company.name(), city: faker.location.city() },
    tour: null,
    departure: "",
    getIn: "",
    showTime: "",
    hasSetlist: false,
    tripKm: null,
    net: null,
    tasks: null,
    myRsvp: null,
    ...overrides,
  });

export const buildCrewGigSummary = (overrides: Partial<CrewGigSummary> = {}): CrewGigSummary =>
  crewGigSummarySchema.parse({
    id: faker.string.uuid(),
    title: faker.music.songName(),
    date: faker.date.future().toISOString().slice(0, 10),
    status: "confirmed",
    venue: { name: faker.company.name(), city: faker.location.city() },
    tour: null,
    departure: "",
    getIn: "",
    showTime: "",
    sleepsAt: null,
    accommodationNotNeeded: false,
    ...overrides,
  });

export const buildGigDeal = (overrides: Partial<GigDeal> = {}): GigDeal =>
  gigDealSchema.parse({
    dealType: "fixedFee",
    fee: null,
    doorPercent: null,
    costs: null,
    rent: null,
    deposit: null,
    ticketPresale: null,
    ticketDoor: null,
    expectedAttendance: null,
    invoiceStatus: "open",
    gemaReported: false,
    dealNotes: "",
    presaleLinks: [],
    ...overrides,
  });

export const buildGigTravel = (overrides: Partial<GigTravel> = {}): GigTravel =>
  gigTravelSchema.parse({
    distanceKm: null,
    durationMin: null,
    returnKm: null,
    returnMin: null,
    petrolPrice: null,
    dieselPrice: null,
    tolls: null,
    cars: [],
    ownTravel: false,
    ...overrides,
  });

export const buildTravelDefaults = (overrides: Partial<TravelDefaults> = {}): TravelDefaults =>
  travelDefaultsSchema.parse({
    petrolPrice: null,
    dieselPrice: null,
    cars: [],
    ...overrides,
  });

export const buildGigTech = (overrides: Partial<GigTech> = {}): GigTech =>
  gigTechSchema.parse({
    soundEngineer: null,
    houseEngineer: false,
    riderSent: false,
    techNotes: "",
    backline: [],
    ...overrides,
  });

export const buildGigHospitality = (overrides: Partial<GigHospitality> = {}): GigHospitality =>
  gigHospitalitySchema.parse({
    catering: false,
    drinks: "",
    buyout: null,
    hospitalityNotes: "",
    ...overrides,
  });

export const buildGigAccommodation = (
  overrides: Partial<GigAccommodation> = {},
): GigAccommodation =>
  gigAccommodationSchema.parse({
    notNeeded: false,
    spots: [],
    ...overrides,
  });

export const buildGigDetail = (overrides: Partial<GigDetail> = {}): GigDetail =>
  gigDetailSchema.parse({
    id: faker.string.uuid(),
    basics: buildGigBasics(),
    venue: null,
    tourLeg: null,
    timetable: [],
    lineup: [],
    contacts: [],
    deal: buildGigDeal(),
    travel: buildGigTravel(),
    tech: buildGigTech(),
    hospitality: buildGigHospitality(),
    accommodation: buildGigAccommodation(),
    rsvps: [],
    announcedAt: null,
    requestAnnouncedAt: null,
    answerReminderSentAt: null,
    closure: null,
    ...overrides,
  });

export const buildSettings = (overrides: Partial<Settings> = {}): Settings =>
  settingsSchema.parse({
    homeAddress: faker.location.streetAddress(),
    petrolPrice: faker.number.float({ min: 1.5, max: 2.1, fractionDigits: 2 }),
    dieselPrice: faker.number.float({ min: 1.4, max: 2, fractionDigits: 2 }),
    answerDays: null,
    discordLocale: "de",
    discordReminderDays: 7,
    discordRequestPing: true,
    discordAnswerReminder: true,
    discordAnswerReminderDays: 2,
    discordNoticeConfirmed: true,
    discordNoticeDeclined: true,
    discordNoticeCancelled: true,
    ...overrides,
  });

export const buildBranding = (overrides: Partial<Branding> = {}): Branding =>
  brandingSchema.parse({
    bandName: faker.music.artist(),
    brandColor: faker.color.rgb({ casing: "lower" }),
    logoVersion: null,
    iconVersion: null,
    ...overrides,
  });

export const buildMember = (overrides: Partial<Member> = {}): Member =>
  memberSchema.parse({
    id: faker.string.uuid(),
    name: faker.person.fullName(),
    avatarVersion: null,
    ...overrides,
  });
