import { checklistTools } from "./checklistTools";
import { lodgingTools } from "./lodgingTools";
import { techTools } from "./techTools";
import { timetableTools } from "./timetableTools";
import { travelTools } from "./travelTools";

export const gigSectionTools = [
  ...timetableTools,
  ...techTools,
  ...travelTools,
  ...lodgingTools,
  ...checklistTools,
];
