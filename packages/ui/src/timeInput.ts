import { tv } from "tailwind-variants";

function hoursAndMinutes(text: string): [string, string] | undefined {
  if (/^\d{1,2}$/u.test(text)) {
    return [text, "0"];
  }
  if (/^\d{3,4}$/u.test(text)) {
    return [text.slice(0, -2), text.slice(-2)];
  }
  const match = /^(?<hours>\d{1,2})[.,:\s]+(?<minutes>\d{1,2})$/u.exec(text);
  return match === null ? undefined : [match.groups?.hours ?? "", match.groups?.minutes ?? ""];
}

export function parseTime(text: string): string | null {
  const trimmed = text.trim();
  if (trimmed === "") {
    return "";
  }
  const parts = hoursAndMinutes(trimmed);
  if (parts === undefined) {
    return null;
  }
  const [hours, minutes] = parts.map(Number);
  if (hours === undefined || minutes === undefined || hours > 23 || minutes > 59) {
    return null;
  }
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function isCompleteTime(text: string): boolean {
  const trimmed = text.trim();
  return /^\d{4}$|^\d{1,2}[.,:\s]+\d{2}$/u.test(trimmed) && parseTime(trimmed) !== null;
}
export const timeInput = tv({ base: "relative" });
