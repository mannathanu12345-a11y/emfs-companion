import { expect, test } from "vitest";
import { dayBehavior, putNotice, resumeReadingDate, type GroupNotice } from "./group-activities";
const notice: GroupNotice = {
  id: "notice",
  groupId: "g",
  bookId: "b",
  date: "2026-12-01",
  kind: "attendance",
  title: "Reminder",
  text: "Write your reflection",
  status: "visible",
  scheduledFor: "",
};
test("attendance day has a reminder but no required reading", () => {
  expect(dayBehavior("attendance")).toEqual({
    readingRequired: false,
    noticeKinds: ["attendance"],
  });
});
test("break day does not require reading", () => {
  expect(dayBehavior("break")).toEqual({ readingRequired: false, noticeKinds: ["break"] });
});
test("final reading can coexist with celebration and introduction", () => {
  expect(dayBehavior("final_reading")).toEqual({
    readingRequired: true,
    noticeKinds: ["celebration", "introduction"],
  });
});
test("finished book has no extra reading step", () =>
  expect(dayBehavior("completed").readingRequired).toBe(false));
test("resume skips a weekend after an inclusive break", () =>
  expect(resumeReadingDate("2026-12-04", [1, 2, 3, 4, 5])).toBe("2026-12-07"));
test("invalid break date is rejected", () =>
  expect(resumeReadingDate("2026-02-30", [1])).toBeNull());
test("only pace admins can save notices", () =>
  expect(() => putNotice([], notice, "batch_admin")).toThrow("pace admin"));
test("notices are replaced without creating duplicate reminders", () =>
  expect(putNotice([notice], { ...notice, text: "Updated" }, "pace_admin")).toEqual([
    { ...notice, text: "Updated" },
  ]));
test("scheduled notice needs a valid time", () =>
  expect(() => putNotice([], { ...notice, status: "scheduled" }, "pace_admin")).toThrow(
    "scheduling time",
  ));
test("empty messages cannot be saved", () =>
  expect(() => putNotice([], { ...notice, text: " " }, "pace_admin")).toThrow("title and message"));
