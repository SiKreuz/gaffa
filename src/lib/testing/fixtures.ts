import { faker } from "@faker-js/faker";

import { contactSchema, gigContactSchema } from "#lib/contact/contact.types.js";
import type { Contact, GigContact } from "#lib/contact/contact.types.js";
import type { Role } from "#lib/labels.js";
import type { GigDetail } from "#lib/server/services/gigs.js";
import type { SoundEngineerSummary } from "#lib/server/services/soundEngineers.js";
import { settingsSchema } from "#lib/settings/settings.types.js";
import type { Settings } from "#lib/settings/settings.types.js";
import { setlistEntrySchema, songSchema } from "#lib/song/song.types.js";
import type { SetlistEntry, Song } from "#lib/song/song.types.js";
import { carSchema } from "#lib/travel/car.types.js";
import type { Car } from "#lib/travel/car.types.js";
import { authUserSchema } from "#lib/user/user.types.js";
import type { AuthUser } from "#lib/user/user.types.js";
import { venueSchema } from "#lib/venue/venue.types.js";
import type { Venue } from "#lib/venue/venue.types.js";

type Timetable = GigDetail["timetable"][number];
type SupportAct = GigDetail["supportActs"][number];
type Backline = GigDetail["backline"][number];
type PresaleLink = GigDetail["presaleLinks"][number];

const gigId = () => faker.string.uuid();

const buildAuthUser = (role: Role): AuthUser =>
  authUserSchema.parse({
    id: faker.string.uuid(),
    email: faker.internet.email(),
    name: faker.person.fullName(),
    role,
  });

export const asRole = (role: Role) => ({
  sveltekit_experimental: { state: { page: { data: { user: buildAuthUser(role) } } } },
});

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

export const timetableEntry = (overrides: Partial<Timetable> = {}): Timetable => ({
  id: faker.string.uuid(),
  gigId: gigId(),
  position: 0,
  kind: "show",
  start: "21:00",
  end: "",
  label: "",
  fixed: 0,
  ...overrides,
});

export const supportAct = (overrides: Partial<SupportAct> = {}): SupportAct => ({
  id: faker.string.uuid(),
  gigId: gigId(),
  position: 0,
  name: faker.music.artist(),
  link: faker.internet.url(),
  contact: faker.person.fullName(),
  stageTime: "20:00",
  sharesBackline: 0,
  ...overrides,
});

export const backlineItem = (overrides: Partial<Backline> = {}): Backline => ({
  id: faker.string.uuid(),
  gigId: gigId(),
  position: 0,
  name: faker.music.genre(),
  provider: "venue",
  note: "",
  ...overrides,
});

export const presaleLink = (overrides: Partial<PresaleLink> = {}): PresaleLink => ({
  id: faker.string.uuid(),
  gigId: gigId(),
  position: 0,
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

export const soundEngineer = (
  overrides: Partial<SoundEngineerSummary> = {},
): SoundEngineerSummary => ({
  id: faker.string.uuid(),
  name: faker.person.fullName(),
  phone: faker.phone.number(),
  email: faker.internet.email(),
  ...overrides,
});

export const gigDetail = (overrides: Partial<GigDetail> = {}): GigDetail => ({
  id: faker.string.uuid(),
  title: faker.music.songName(),
  date: faker.date.future().toISOString().slice(0, 10),
  status: "bestaetigt",
  type: "club",
  venueId: null,
  venue: null,
  tourId: null,
  tourLeg: null,
  soundEngineerId: null,
  soundEngineer: null,
  houseEngineer: 0,
  notes: "",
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
  gemaReported: 0,
  dealNotes: "",
  distanceKm: null,
  durationMin: null,
  returnKm: null,
  returnMin: null,
  people: null,
  petrolPrice: null,
  dieselPrice: null,
  tolls: null,
  riderSent: 0,
  stagePlotSent: 0,
  inputListSent: 0,
  techNotes: "",
  catering: 0,
  drinks: "",
  buyout: null,
  hospitalityNotes: "",
  accommodationType: "keine",
  accommodationName: "",
  accommodationAddress: "",
  accommodationLink: "",
  beds: null,
  checkIn: "",
  breakfast: 0,
  accommodationPaid: 0,
  accommodationNotes: "",
  createdAt: faker.date.past(),
  contacts: [],
  cars: [],
  timetable: [],
  supportActs: [],
  backline: [],
  presaleLinks: [],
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
