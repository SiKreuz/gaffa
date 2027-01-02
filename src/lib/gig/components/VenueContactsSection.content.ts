import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

import gigContent from "../gig.content";

export default {
  key: "VenueContactsSection",
  content: {
    title: gigContent.content.contacts,
    addAddress: t({ de: "Adresse ergänzen", en: "Add address" }),
    capacity: t({ de: "Kapazität", en: "Capacity" }),
    stage: t({ de: "Bühne", en: "Stage" }),
    website: commonContent.content.website,
    open: t({ de: "Öffnen", en: "Open" }),
    notes: gigContent.content.notes,
    loadIn: gigContent.content.loadIn,
    removeContact: t({ de: "Kontakt entfernen", en: "Remove contact" }),
    saveRoles: t({ de: "Rollen speichern", en: "Save roles" }),
    contact: t({ de: "Kontakt", en: "Contact" }),
    chooseContact: t({ de: "Kontakt wählen …", en: "Choose a contact …" }),
    link: t({ de: "Verknüpfen", en: "Link" }),
    newContact: t({ de: "Neuer Kontakt?", en: "New contact?" }),
    createAtVenue: t({
      de: "Bei der Venue zuordnen oder anlegen",
      en: "Assign or create it at the venue",
    }),
    createAtAct: t({
      de: "Bei der Band zuordnen oder anlegen",
      en: "Assign or create it at the band",
    }),
    venueFirst: t({
      de: "Wähle zuerst eine Venue oder einen Headliner, dann kannst du ihre Kontakte verknüpfen.",
      en: "Choose a venue or a headliner first, then you can link their contacts.",
    }),
  },
} satisfies Dictionary;
