import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import { settlementErrors } from "./messages.settlement";

export default {
  key: "messages",
  content: {
    validation: {
      invalid: t({ de: "Ungültige Eingabe", en: "Invalid input" }),
      tooLong: t({ de: "Der Text ist zu lang", en: "The text is too long" }),
      nameRequired: t({ de: "Bitte einen Namen angeben", en: "Please enter a name" }),
      addressNotPicked: t({
        de: "Bitte eine Adresse aus der Liste wählen",
        en: "Please choose an address from the list",
      }),
      actNameTaken: t({
        de: "Eine Band mit diesem Namen gibt es schon.",
        en: "A band with this name already exists.",
      }),
      festivalNameTaken: t({
        de: "Dieses Festival gibt es in diesem Jahr schon.",
        en: "This festival already exists for that year.",
      }),
      lastDayBeforeFirst: t({
        de: "Der letzte Tag darf nicht vor dem ersten liegen",
        en: "The last day must not be before the first",
      }),
      titleRequired: t({ de: "Bitte einen Titel angeben", en: "Please enter a title" }),
      taskRequired: t({ de: "Bitte eine Aufgabe angeben", en: "Please enter a task" }),
      dateRequired: t({ de: "Bitte ein Datum angeben", en: "Please enter a date" }),
      amountRequired: t({
        de: "Bitte einen Betrag über 0 angeben",
        en: "Please enter an amount above 0",
      }),
      amountTooLarge: t({ de: "Höchstens 1.000.000 €", en: "At most €1,000,000" }),
      atMostCents: t({
        de: "Höchstens zwei Nachkommastellen",
        en: "At most two decimal places",
      }),
      contactRequired: t({ de: "Bitte einen Kontakt wählen", en: "Please choose a contact" }),
      venueRequired: t({ de: "Bitte eine Venue wählen", en: "Please choose a venue" }),
      gigRequired: t({ de: "Bitte einen Gig wählen", en: "Please choose a gig" }),
      tourRequired: t({ de: "Bitte eine Tour wählen", en: "Please choose a tour" }),
      actRequired: t({ de: "Bitte eine Band wählen", en: "Please choose a band" }),
      ownerRequired: t({
        de: "Bitte eine Venue oder Band wählen",
        en: "Please choose a venue or band",
      }),
      duplicateDate: t({ de: "Jeden Termin nur einmal", en: "Each date only once" }),
      tooManyDates: t({ de: "Höchstens 20 Termine", en: "At most 20 dates" }),
      oneDateOnly: t({
        de: "Bitte genau einen Termin angeben",
        en: "Please enter exactly one date",
      }),
      pastDate: t({ de: "Der Termin liegt in der Vergangenheit.", en: "The date is in the past." }),
      contactNotAtFestival: t({
        de: "Dieser Kontakt gehört nicht zu diesem Festival.",
        en: "This contact doesn't belong to this festival.",
      }),
      festivalGone: t({
        de: "Dieses Festival gibt es nicht mehr. Bitte wähl ein anderes.",
        en: "This festival no longer exists. Please choose another.",
      }),
      festivalRequired: t({ de: "Bitte ein Festival wählen", en: "Please choose a festival" }),
      sharesRequired: t({ de: "Bitte mindestens einen Anteil wählen", en: "Please pick a share" }),
      festivalOver: t({
        de: "Das Festival ist schon vorbei.",
        en: "The festival is already over.",
      }),
      dayOutsideFestival: t({ de: "Nur Festivaltage", en: "Festival days only" }),
      tourGone: t({
        de: "Diese Tour gibt es nicht mehr. Bitte wähl eine andere.",
        en: "This tour no longer exists. Please choose another.",
      }),
      tourSettled: t({
        de: "Diese Tour ist schon abgerechnet.",
        en: "This tour has already been settled.",
      }),
      contactNotAtVenue: t({
        de: "Dieser Kontakt gehört nicht zu dieser Venue.",
        en: "This contact doesn't belong to this venue.",
      }),
      contactNotWithAct: t({
        de: "Dieser Kontakt gehört nicht zu dieser Band.",
        en: "This contact doesn't belong to this band.",
      }),
      venueOrName: t({
        de: "Bitte Venue oder Namen angeben",
        en: "Please choose a venue or enter a name",
      }),
      actGone: t({
        de: "Diese Band gibt es nicht mehr. Bitte wähl eine andere.",
        en: "This band no longer exists. Please choose another.",
      }),
      venueGone: t({
        de: "Diese Venue gibt es nicht mehr. Bitte wähl eine andere.",
        en: "This venue no longer exists. Please choose another.",
      }),
      consumptionRequired: t({
        de: "Bitte den Verbrauch angeben",
        en: "Please enter the consumption",
      }),
      labelMissing: t({ de: "Bezeichnung fehlt", en: "Label missing" }),
      songMissing: t({ de: "Song fehlt", en: "Song missing" }),
      userMissing: t({ de: "Benutzer fehlt", en: "User missing" }),
      taskMissing: t({ de: "Aufgabe fehlt", en: "Task missing" }),
      countMissing: t({ de: "Anzahl fehlt", en: "Count missing" }),
      invalidNumber: t({ de: "Keine gültige Zahl", en: "Not a valid number" }),
      notNegative: t({ de: "Darf nicht negativ sein", en: "Must not be negative" }),
      wholeNumber: t({ de: "Ganze Zahl angeben", en: "Enter a whole number" }),
      atMostHundredPercent: t({ de: "Höchstens 100 %", en: "At most 100 %" }),
      unrealisticConsumption: t({ de: "Unrealistischer Verbrauch", en: "Unrealistic consumption" }),
      unrealisticRatePerKm: t({ de: "Unrealistische Pauschale", en: "Unrealistic rate" }),
      unrealisticElectricityPrice: t({ de: "Unrealistischer Preis", en: "Unrealistic price" }),
      invalidTime: t({ de: "Ungültige Uhrzeit", en: "Invalid time" }),
      invalidColor: t({ de: "Keine gültige Farbe", en: "Not a valid color" }),
      weekdayRequired: t({ de: "Bitte einen Wochentag wählen", en: "Please choose a weekday" }),
      untilAfterFrom: t({
        de: "„Bis“ darf nicht vor „Ab“ liegen",
        en: "“Until” must not be before “from”",
      }),
      seriesEmpty: t({
        de: "Der Wochentag kommt in diesem Zeitraum nicht vor",
        en: "The weekday doesn't occur in this range",
      }),
      timeRequired: t({ de: "Bitte eine Uhrzeit angeben", en: "Please enter a time" }),
      endAfterStart: t({
        de: "Ende muss nach dem Beginn liegen",
        en: "The end must be after the start",
      }),
      endDateAfterDate: t({
        de: "Der letzte Tag muss nach dem ersten liegen",
        en: "The last day must be after the first",
      }),
      spanTooLong: t({
        de: "Höchstens 14 Tage nach dem ersten Tag",
        en: "At most 14 days after the first day",
      }),
      invalidLink: t({ de: "Ungültiger Link", en: "Invalid link" }),
      tooManySpots: t({ de: "Höchstens 20 Schlafplätze", en: "At most 20 sleeping spots" }),
      guestTwice: t({
        de: "Jede Person schläft nur an einem Ort",
        en: "Each person sleeps in one place only",
      }),
      invalidWebhook: t({
        de: "Bitte eine Discord-Webhook-URL angeben (https://discord.com/api/webhooks/…)",
        en: "Please enter a Discord webhook URL (https://discord.com/api/webhooks/…)",
      }),
      reminderDaysRange: t({
        de: "Zwischen 0 und 60 Tagen angeben",
        en: "Enter between 0 and 60 days",
      }),
      answerReminderDaysRange: t({
        de: "Zwischen 1 und 14 Tagen angeben",
        en: "Enter between 1 and 14 days",
      }),
      invalidTask: t({ de: "Ungültige Aufgabe", en: "Invalid task" }),
      answerDaysRange: t({
        de: "Zwischen 1 und 60 Tagen angeben",
        en: "Enter between 1 and 60 days",
      }),
      afterGig: t({ de: "Höchstens bis zum Gig-Tag", en: "No later than the gig day" }),
      durationFormat: t({ de: "Dauer als m:ss angeben", en: "Enter the duration as m:ss" }),
      durationTooLong: t({ de: "Höchstens 99:59", en: "At most 99:59" }),
      fileRequired: t({ de: "Bitte eine Datei wählen", en: "Please choose a file" }),
      fileTooLarge: t({ de: "Größer als 25 MB", en: "Larger than 25 MB" }),
      logoTooLarge: t({ de: "Höchstens 512 KB", en: "At most 512 KB" }),
      logoTypeNotAllowed: t({ de: "Nur SVG oder PNG", en: "SVG or PNG only" }),
      iconTypeNotAllowed: t({ de: "Nur PNG", en: "PNG only" }),
      fileNameTooLong: t({
        de: "Dateiname länger als 200 Zeichen",
        en: "File name longer than 200 characters",
      }),
      fileTypeNotAllowed: t({
        de: "Dieser Dateityp ist nicht erlaubt",
        en: "This file type isn't allowed",
      }),
      duplicateCheck: t({
        de: "Jede Prüfung darf nur einmal vorkommen",
        en: "Each check may appear only once",
      }),
    },
    errors: {
      invalidRequest: t({ de: "Ungültige Anfrage", en: "Invalid request" }),
      unexpected: t({
        de: "Ein unerwarteter Fehler ist aufgetreten.",
        en: "An unexpected error occurred.",
      }),
      invalidAnswer: t({ de: "Ungültige Antwort", en: "Invalid answer" }),
      invalidChange: t({ de: "Ungültige Änderung", en: "Invalid change" }),
      gigHasEntries: t({
        de: "Dieser Gig hat Buchungen oder ist abgerechnet und kann nicht gelöscht werden.",
        en: "This gig has entries or has been settled and can't be deleted.",
      }),
      tourHasEntries: t({
        de: "Diese Tour hat eigene Buchungen oder ist abgerechnet und kann nicht gelöscht werden.",
        en: "This tour has entries of its own or has been settled and can't be deleted.",
      }),
      dayNotOpenable: t({ de: "Nur für Festival-Anfragen", en: "Festival requests only" }),
      ...settlementErrors,
      personUnknown: t({ de: "Diese Person gibt es nicht.", en: "This person doesn't exist." }),
      logoUnreadable: t({
        de: "Die Datei ist kein lesbares SVG oder PNG.",
        en: "The file is not a readable SVG or PNG.",
      }),
      iconUnreadable: t({
        de: "Die Datei ist kein lesbares PNG.",
        en: "The file is not a readable PNG.",
      }),
      iconNotSquare: t({ de: "Das Symbol muss quadratisch sein.", en: "The icon must be square." }),
      iconTooSmall: t({
        de: "Das Symbol muss mindestens 180 × 180 Pixel groß sein.",
        en: "The icon must be at least 180 × 180 pixels.",
      }),
      lodgingFull: t({
        de: "Dieser Schlafplatz ist schon voll.",
        en: "This place is already full.",
      }),
      carFull: t({ de: "In diesem Auto ist kein Platz mehr.", en: "This car has no seat left." }),
      othersMoved: t({
        de: "Andere Leute einteilen darf nur die Logistik.",
        en: "Only logistics may place other people.",
      }),
      gigClosed: t({
        de: "Der Gig ist abgelehnt oder abgesagt.",
        en: "The gig is declined or cancelled.",
      }),
      statusNotAllowed: t({
        de: "Dieser Statuswechsel ist nicht möglich.",
        en: "This status change is not possible.",
      }),
      requestNotOpen: t({
        de: "Diese Anfrage ist nicht mehr offen.",
        en: "This request is no longer open.",
      }),
      notSignedIn: t({ de: "Nicht angemeldet", en: "Not signed in" }),
      forbidden: t({ de: "Keine Berechtigung", en: "Not allowed" }),
      checksItself: t({ de: "Hakt sich automatisch ab", en: "Ticks itself off automatically" }),
      ownAccount: t({
        de: "Dein eigenes Konto kannst du hier nicht ändern.",
        en: "You can't change your own account here.",
      }),
      withoutAccount: t({
        de: "Für einen Eintrag ohne Konto geht das nicht.",
        en: "Not possible for an entry without an account.",
      }),
      mergeRefused: t({
        de: "Zusammenführen geht nur von einem Eintrag ohne Konto in ein aktives Konto.",
        en: "You can only merge an entry without an account into an active account.",
      }),
      noUpcomingGig: t({
        de: "Es steht kein bestätigter Gig an.",
        en: "There is no upcoming confirmed gig.",
      }),
      discordFailed: t({
        de: "Discord hat die Nachricht nicht angenommen.",
        en: "Discord did not accept the message.",
      }),
      notRequestable: t({
        de: "Nur Angebote werden in Discord gepostet.",
        en: "Only offers are posted to Discord.",
      }),
      notAnnounceable: t({
        de: "Nur bestätigte, kommende Gigs werden angekündigt.",
        en: "Only confirmed, upcoming gigs are announced.",
      }),
    },
    notFound: {
      page: t({ de: "Diese Seite gibt es nicht.", en: "This page does not exist." }),
      gig: t({ de: "Gig nicht gefunden", en: "Gig not found" }),
      gigOrContact: t({ de: "Gig oder Kontakt nicht gefunden", en: "Gig or contact not found" }),
      gigOrTask: t({ de: "Gig oder Aufgabe nicht gefunden", en: "Gig or task not found" }),
      gigOrMember: t({ de: "Gig oder Mitglied nicht gefunden", en: "Gig or member not found" }),
      lodging: t({ de: "Schlafplatz nicht gefunden", en: "Sleeping spot not found" }),
      ledgerEntry: t({ de: "Buchung nicht gefunden", en: "Entry not found" }),
      task: t({ de: "Aufgabe nicht gefunden", en: "Task not found" }),
      tour: t({ de: "Tour nicht gefunden", en: "Tour not found" }),
      venue: t({ de: "Venue nicht gefunden", en: "Venue not found" }),
      act: t({ de: "Band nicht gefunden", en: "Band not found" }),
      festival: t({ de: "Festival nicht gefunden", en: "Festival not found" }),
      contact: t({ de: "Kontakt nicht gefunden", en: "Contact not found" }),
      song: t({ de: "Song nicht gefunden", en: "Song not found" }),
      rehearsal: t({ de: "Probe nicht gefunden", en: "Rehearsal not found" }),
      car: t({ de: "Auto nicht gefunden", en: "Car not found" }),
      gigOrSoundEngineer: t({
        de: "Gig oder Tontechniker nicht gefunden",
        en: "Gig or sound engineer not found",
      }),
      user: t({ de: "Benutzer nicht gefunden", en: "User not found" }),
      calendar: t({ de: "Kalender nicht gefunden", en: "Calendar not found" }),
      file: t({ de: "Datei nicht gefunden", en: "File not found" }),
      bandDocument: t({ de: "Band-Dokument nicht gefunden", en: "Band document not found" }),
      receipt: t({ de: "Beleg nicht gefunden", en: "Receipt not found" }),
      invoice: t({ de: "Rechnung nicht gefunden", en: "Invoice not found" }),
      share: t({ de: "Anteil nicht gefunden", en: "Share not found" }),
      logo: t({ de: "Kein Logo hinterlegt", en: "No logo set" }),
    },
  },
} satisfies Dictionary;
