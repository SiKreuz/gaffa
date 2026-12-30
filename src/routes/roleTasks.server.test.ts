import { describe, expect } from "vitest";

import { currentDay } from "#lib/server/clock.js";
import { test } from "#lib/server/routeTesting.js";
import { setDiscordWebhookUrl } from "#lib/settings/server/settings.service.js";

import { load as loadLayout } from "./+layout.server";
import { load as loadTasks } from "./tasks/+page.server";

const day = currentDay();
const tomorrow = day.add({ days: 1 }).toString();
const yesterday = day.subtract({ days: 1 }).toString();
const dueRequest = {
  status: "requested",
  date: day.add({ days: 30 }).toString(),
  requestedAt: day.subtract({ days: 14 }).toString(),
  followUpOn: yesterday,
} as const;

describe("tasks by role", () => {
  test("lists booking tasks for booking and finance tasks for finance", async ({
    visit,
    insertGig,
    insertMember,
  }) => {
    await insertGig({ status: "confirmed", date: tomorrow });
    await insertGig({ status: "confirmed", date: yesterday });
    await insertGig(dueRequest);
    const people = [
      await insertMember(),
      await insertMember("booking"),
      await insertMember("finance"),
    ];

    const seen = [];
    for (const { id } of people) {
      const { result } = await visit({ route: "/tasks", params: {}, as: id }, loadTasks);
      seen.push(result);
    }

    expect(seen).toMatchObject([
      { tasks: [], bookingTasks: [], financeTasks: [] },
      { bookingTasks: [{}], financeTasks: [] },
      { tasks: [], bookingTasks: [], financeTasks: [{}] },
    ]);
    expect(seen[1]).not.toMatchObject({ tasks: [] });
  });

  test("counts overdue tasks for booking and due follow-ups for the band", async ({
    db,
    visit,
    insertGig,
    insertMember,
    insertCrew,
  }) => {
    await setDiscordWebhookUrl(db, "https://discord.com/api/webhooks/1234567890/secret_TOKEN-1");
    await insertGig({ status: "confirmed", date: tomorrow });
    await insertGig(dueRequest);
    const [viewer, booking] = [await insertMember(), await insertMember("booking")];
    const crew = await insertCrew();

    const seen = [];
    for (const { id } of [viewer, booking, crew]) {
      const { result } = await visit({ route: "/", params: {}, as: id }, loadLayout);
      seen.push(result);
    }
    const stranger = await visit({ route: "/login", params: {} }, loadLayout);

    expect(seen).toMatchObject([
      { overdueTasks: 0, dueFollowUps: 1 },
      { dueFollowUps: 1 },
      { overdueTasks: 0, dueFollowUps: 0 },
    ]);
    expect(seen[1]).not.toMatchObject({ overdueTasks: 0 });
    expect(stranger.result).toMatchObject({
      overdueTasks: 0,
      dueFollowUps: 0,
      discordReminder: null,
    });
  });
});
