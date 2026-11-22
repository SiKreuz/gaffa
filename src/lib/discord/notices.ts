import type { GigStatus } from "#lib/enums.js";
import type { Settings } from "#lib/settings/settings.types.js";

const noticeStatuses = ["confirmed", "declined", "cancelled"] as const satisfies GigStatus[];

export type NoticeStatus = (typeof noticeStatuses)[number];

const noticeSetting = {
  confirmed: "discordNoticeConfirmed",
  declined: "discordNoticeDeclined",
  cancelled: "discordNoticeCancelled",
} as const satisfies Record<NoticeStatus, keyof Settings>;

type NoticeSettings = Pick<Settings, (typeof noticeSetting)[NoticeStatus]>;

export function enabledNotices(settings: NoticeSettings): NoticeStatus[] {
  return noticeStatuses.filter((status) => settings[noticeSetting[status]]);
}

export function announcesChange(from: GigStatus | null, to: NoticeStatus): boolean {
  return !(from === "requested" && to === "declined");
}
