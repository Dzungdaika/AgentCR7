import { afterEach, describe, expect, it, vi } from "vitest";

import type { TaskRecord } from "../store.ts";
import { CLEANUP_BATCH, CLEANUP_EVERY_MS, CLEANUP_FIRST_MS, CLEANUP_NEXT_BATCH_MS, finishedRoutineThreads, startRoutineThreadCleanup, type RoutineThreadCleanupDeps } from "./routine-thread-cleanup.ts";

const DAY = 24 * 60 * 60 * 1000, NOW = Date.parse("2026-12-22T00:00:00Z");
const run = (threadId: string, over: Partial<TaskRecord> = {}) => ({ threadId, routineRunId: `run-${threadId}`, createdAt: NOW - 9 * DAY, updatedAt: NOW - 9 * DAY, ...over }) as TaskRecord;

function fixture(tasks: TaskRecord[], over: Partial<RoutineThreadCleanupDeps> = {}) {
  const bot = { id: "bot", threadId: "open", tasks };
  const deps: RoutineThreadCleanupDeps = {
    bots: () => [bot],
    retentionDays: () => 3,
    routineThreadsInUse: () => new Set(["last"]),
    inUse: (_botId, threadId) => threadId === "waited-on",
    deleteTasks: (_botId, threadIds) => { bot.tasks = bot.tasks.filter((task) => !threadIds.includes(task.threadId)); return { deleted: threadIds }; },
    now: () => NOW,
    ...over,
  };
  return { bot, deps };
}

afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

describe("cleaning up finished routine conversations", () => {
  it("takes only old, resting conversations a run opened", () => {
    const { deps } = fixture([
      run("old"), run("failed", { activity: "dead" }), run("idle", { activity: "idle" }), run("no-stamp", { updatedAt: undefined }),
      run("person", { routineRunId: undefined }), run("open"), run("last"), run("waited-on"), run("pinned", { pinned: true }), run("busy", { busy: true }),
      run("asks", { activity: "waiting-on-you" }), run("edge", { updatedAt: NOW - 3 * DAY }), run("fresh", { updatedAt: NOW }),
    ]);
    expect(finishedRoutineThreads(deps, 3, 100)).toEqual([{ botId: "bot", threadIds: ["old", "failed", "idle", "no-stamp"] }]);
    expect(finishedRoutineThreads(deps, 3, 2)).toEqual([{ botId: "bot", threadIds: ["old", "failed"] }]);
    expect(finishedRoutineThreads({ ...deps, routineThreadsInUse: () => null }, 3, 100)).toEqual([]);
  });

  it("works through a backlog in batches, then looks once an hour", async () => {
    vi.useFakeTimers();
    vi.spyOn(console, "log").mockImplementation(() => {});
    const { bot, deps } = fixture(Array.from({ length: CLEANUP_BATCH + 5 }, (_, i) => run(`t${i}`)));
    startRoutineThreadCleanup(deps);
    await vi.advanceTimersByTimeAsync(CLEANUP_FIRST_MS - 1);
    expect(bot.tasks).toHaveLength(CLEANUP_BATCH + 5);
    await vi.advanceTimersByTimeAsync(1);
    expect(bot.tasks).toHaveLength(5);
    await vi.advanceTimersByTimeAsync(CLEANUP_NEXT_BATCH_MS);
    expect(bot.tasks).toHaveLength(0);
    bot.tasks.push(run("later"));
    await vi.advanceTimersByTimeAsync(CLEANUP_EVERY_MS - 1);
    expect(bot.tasks).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(bot.tasks).toHaveLength(0);
  });

  it("deletes nothing until a number of days is set, and goes on after a failed pass", async () => {
    vi.useFakeTimers();
    vi.spyOn(console, "log").mockImplementation(() => {});
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    let days: number | null = null, broken = true;
    const { bot, deps } = fixture([run("old")], { retentionDays: () => days });
    const remove = deps.deleteTasks;
    startRoutineThreadCleanup({ ...deps, deleteTasks: (...args) => { if (broken) throw new Error("disk full"); return remove(...args); } });
    await vi.advanceTimersByTimeAsync(CLEANUP_FIRST_MS + CLEANUP_EVERY_MS);
    expect(bot.tasks).toHaveLength(1);
    days = 3;
    await vi.advanceTimersByTimeAsync(CLEANUP_EVERY_MS);
    expect(warn).toHaveBeenCalledWith("routine conversation cleanup failed: disk full");
    broken = false;
    await vi.advanceTimersByTimeAsync(CLEANUP_EVERY_MS);
    expect(bot.tasks).toHaveLength(0);
  });
});
