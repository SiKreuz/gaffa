import { catalogTools } from "./catalog";
import { catalogDeletions } from "./catalogDeletions";
import { gigDeletions } from "./gigDeletions";
import { gigLookupTools } from "./gigLookupTools";
import { gigSectionTools } from "./gigSections";
import { gigTools } from "./gigTools";
import { ledgerTools } from "./ledgerTools";
import { rsvpTools } from "./rsvpTools";
import { songTools } from "./songTools";
import type { Tool } from "./tool";
import { uploadTools } from "./uploadTools";

export const tools: readonly Tool[] = [
  ...catalogTools,
  ...gigLookupTools,
  ...gigTools,
  ...gigSectionTools,
  ...rsvpTools,
  ...songTools,
  ...ledgerTools,
  ...catalogDeletions,
  ...gigDeletions,
  ...uploadTools,
];
