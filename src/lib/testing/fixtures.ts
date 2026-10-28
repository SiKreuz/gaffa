import { faker } from "@faker-js/faker";

import { contactSchema, gigContactSchema } from "#lib/contact/contact.types.js";
import type { Contact, GigContact } from "#lib/contact/contact.types.js";
import { gigDealSchema, presaleLinkSchema } from "#lib/deal/deal.types.js";
import type { GigDeal, PresaleLink } from "#lib/deal/deal.types.js";
import {
  gigBasicsSchema,
  gigDetailSchema,
  supportActSchema,
  timetableEntrySchema,
} from "#lib/gig/gig.types.js";
import type { GigBasics, GigDetail, SupportAct, TimetableEntry } from "#lib/gig/gig.types.js";
import {
  gigAccommodationSchema,
  gigHospitalitySchema,
} from "#lib/hospitality/hospitality.types.js";
import type { GigAccommodation, GigHospitality } from "#lib/hospitality/hospitality.types.js";
import type { Role } from "#lib/labels.js";
import { settingsSchema } from "#lib/settings/settings.types.js";
import type { Settings } from "#lib/settings/settings.types.js";
import { setlistEntrySchema, songSchema } from "#lib/song/song.types.js";
import type { SetlistEntry, Song } from "#lib/song/song.types.js";
import { soundEngineerSchema } from "#lib/tech/soundEngineer.types.js";
import type { SoundEngineer } from "#lib/tech/soundEngineer.types.js";
import { backlineItemSchema, gigTechSchema } from "#lib/tech/tech.types.js";
import type { BacklineItem, GigTech } from "#lib/tech/tech.types.js";
import { tourStopSchema } from "#lib/tour/tour.types.js";
import type { TourStop } from "#lib/tour/tour.types.js";
import { carSchema } from "#lib/travel/car.types.js";
import type { Car } from "#lib/travel/car.types.js";
import { gigTravelSchema } from "#lib/travel/travel.types.js";
import type { GigTravel } from "#lib/travel/travel.types.js";
import { authUserSchema } from "#lib/user/user.types.js";
import type { AuthUser } from "#lib/user/user.types.js";
import { venueSchema } from "#lib/venue/venue.types.js";
import type { Venue } from "#lib/venue/venue.types.js";

export const buildAuthUser = (role: Role): AuthUser =>
  authUserSchema.parse({
    id: faker.string.uuid(),
    email: faker.internet.email(),
    name: faker.person.fullName(),
    role,
  });

export const asRole = (role: Role) => ({
  sveltekit_experimental: { state: { page: { data: { user: buildAuthUser(role) } } } },
});

export const atPath = (path: string, role: Role) => {
  const { page } = asRole(role).sveltekit_experimental.state;
  return {
    layout: "fullscreen",
    sveltekit_experimental: { state: { page: { ...page, url: new URL(path, location.origin) } } },
  };
};

export const buildVenue = (overrides: Partial<Venue> = {}): Venue =>
  venueSchema.parse({
    id: faker.string.uuid(),
    name: faker.company.name(),
    address: faker.location.streetAddress(),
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
    name: faker.person.fullName(),
    company: faker.company.name(),
    phone: faker.phone.number(),
    email: faker.internet.email(),
    notes: "",
    ...overrides,
  });

export const buildGigContact = (overrides: Partial<GigContact> = {}): GigContact =>
  gigContactSchema.parse({
    role: faker.person.jobTitle(),
    contact: buildContact(),
    ...overrides,
  });

export const buildCar = (overrides: Partial<Car> = {}): Car =>
  carSchema.parse({
    id: faker.string.uuid(),
    name: faker.vehicle.model(),
    consumption: faker.number.float({ min: 5, max: 12, fractionDigits: 1 }),
    fuel: "diesel",
    seats: 5,
    standard: true,
    ...overrides,
  });

export const buildSoundEngineer = (overrides: Partial<SoundEngineer> = {}): SoundEngineer =>
  soundEngineerSchema.parse({
    id: faker.string.uuid(),
    name: faker.person.fullName(),
    phone: faker.phone.number(),
    email: faker.internet.email(),
    ...overrides,
  });

export const buildGigBasics = (overrides: Partial<GigBasics> = {}): GigBasics =>
  gigBasicsSchema.parse({
    title: faker.music.songName(),
    date: faker.date.future().toISOString().slice(0, 10),
    status: "bestaetigt",
    type: "club",
    notes: "",
    venueId: null,
    tourId: null,
    ...overrides,
  });

export const buildGigDeal = (overrides: Partial<GigDeal> = {}): GigDeal =>
  gigDealSchema.parse({
    dealType: "festgage",
    fee: null,
    doorPercent: null,
    costs: null,
    rent: null,
    deposit: null,
    ticketPresale: null,
    ticketDoor: null,
    expectedAttendance: null,
    invoiceStatus: "offen",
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
    people: null,
    petrolPrice: null,
    dieselPrice: null,
    tolls: null,
    cars: [],
    ...overrides,
  });

export const buildGigTech = (overrides: Partial<GigTech> = {}): GigTech =>
  gigTechSchema.parse({
    soundEngineer: null,
    houseEngineer: false,
    riderSent: false,
    stagePlotSent: false,
    inputListSent: false,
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
    accommodationType: "keine",
    accommodationName: "",
    accommodationAddress: "",
    accommodationLink: "",
    beds: null,
    checkIn: "",
    breakfast: false,
    accommodationPaid: false,
    accommodationNotes: "",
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
    ...overrides,
  });

export const buildSong = (overrides: Partial<Song> = {}): Song =>
  songSchema.parse({
    id: faker.string.uuid(),
    title: faker.music.songName(),
    durationSec: faker.number.int({ min: 150, max: 330 }),
    notes: "",
    ...overrides,
  });

export const buildSettings = (overrides: Partial<Settings> = {}): Settings =>
  settingsSchema.parse({
    homeAddress: faker.location.streetAddress(),
    bandSize: faker.number.int({ min: 2, max: 6 }),
    petrolPrice: faker.number.float({ min: 1.5, max: 2.1, fractionDigits: 2 }),
    dieselPrice: faker.number.float({ min: 1.4, max: 2, fractionDigits: 2 }),
    ...overrides,
  });

export const buildSetlistEntry = (song: Song = buildSong()): SetlistEntry =>
  setlistEntrySchema.parse({
    songId: song.id,
    title: song.title,
    durationSec: song.durationSec,
  });

export const buildTourStop = (overrides: Partial<TourStop> = {}): TourStop =>
  tourStopSchema.parse({
    id: faker.string.uuid(),
    title: faker.music.songName(),
    date: faker.date.future().toISOString().slice(0, 10),
    status: "bestaetigt",
    venue: null,
    distanceKm: null,
    returnKm: null,
    tolls: null,
    petrolPrice: null,
    dieselPrice: null,
    cars: [],
    ...overrides,
  });
