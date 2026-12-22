// Deletes the conversations finished routine runs left behind, once older than the days the person set. Off until set.
//
// Safety: only a conversation a routine's run opened and no person wrote in goes (a person's message clears
// routineRunId), and never one that is open, pinned, working, waiting on anyone, or the last its routine worked in.
import type { BotRecord, TaskRecord } from "../store.ts";

const DAY_MS = 24 * 60 * 60 * 1000;
export const CLEANUP_FIRST_MS = 5 * 60 * 1000;
export const CLEANUP_EVERY_MS = 60 * 60 * 1000;
/** Between batches while more remain, so turns run in between. */
export const CLEANUP_NEXT_BATCH_MS = 30 * 1000;
export const CLEANUP_BATCH = 25;

export interface RoutineThreadCleanupDeps {
  bots(): ReadonlyArray<Pick<BotRecord, "id" | "threadId" | "tasks">>;
  retentionDays(): number | null;
  /** Conversations of unfinished runs, and the last one each routine worked in; null while the runs cannot be read. */
  routineThreadsInUse(): ReadonlySet<string> | null;
  /** Anything else that still needs the conversation. */
  inUse(botId: string, threadId: string): boolean;
  deleteTasks(botId: string, threadIds: string[]): { deleted: string[] } | null;
  now?(): number;
}

const RESTING: ReadonlySet<TaskRecord["activity"]> = new Set([undefined, "idle", "dead"]);

export function finishedRoutineThreads(deps: RoutineThreadCleanupDeps, retentionDays: number, max: number): Array<{ botId: string; threadIds: string[] }> {
  const kept = deps.routineThreadsInUse();
  if (!kept) return [];
  const cutoff = (deps.now ?? Date.now)() - retentionDays * DAY_MS;
  const batches: Array<{ botId: string; threadIds: string[] }> = [];
  let left = max;
  for (const bot of deps.bots()) {
    const threadIds: string[] = [];
    for (const task of bot.tasks ?? []) {
      if (left === 0) break;
      if (!task.routineRunId || task.threadId === bot.threadId || task.pinned || task.busy || !RESTING.has(task.activity)) continue;
      if ((task.updatedAt ?? task.createdAt) >= cutoff || kept.has(task.threadId) || deps.inUse(bot.id, task.threadId)) continue;
      threadIds.push(task.threadId);
      left -= 1;
    }
    if (threadIds.length) batches.push({ botId: bot.id, threadIds });
  }
  return batches;
}

export function startRoutineThreadCleanup(deps: RoutineThreadCleanupDeps): void {
  const pass = (): number => {
    const retentionDays = deps.retentionDays();
    if (retentionDays === null) return CLEANUP_EVERY_MS;
    let deleted = 0;
    for (const { botId, threadIds } of finishedRoutineThreads(deps, retentionDays, CLEANUP_BATCH)) deleted += deps.deleteTasks(botId, threadIds)?.deleted.length ?? 0;
    if (deleted) console.log(`[retention] deleted ${deleted} finished routine conversation(s) past ${retentionDays} day(s)`);
    return deleted === CLEANUP_BATCH ? CLEANUP_NEXT_BATCH_MS : CLEANUP_EVERY_MS;
  };
  const schedule = (wait: number) => void setTimeout(() => {
    let next = CLEANUP_EVERY_MS;
    try {
      next = pass();
    } catch (error) {
      console.warn(`routine conversation cleanup failed: ${error instanceof Error ? error.message : String(error)}`);
    }
    schedule(next);
  }, wait).unref();
  schedule(CLEANUP_FIRST_MS);
}
