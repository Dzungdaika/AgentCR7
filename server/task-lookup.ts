/** Finds a conversation by its id without walking the bot's whole list. A remembered place is used only when the task
 *  there still has that id, so a list changed in place is never answered from a stale entry. Ids are unique in a list. */
export class ThreadPositions<T extends { threadId: string }> {
  private readonly places = new WeakMap<readonly T[], Map<string, number>>();

  find(tasks: readonly T[] | undefined, threadId: string): T | undefined {
    if (!tasks) return undefined;
    const known = tasks[this.places.get(tasks)?.get(threadId) ?? -1];
    if (known?.threadId === threadId) return known;
    const found = tasks.find((task) => task.threadId === threadId);
    if (found) this.places.set(tasks, new Map(tasks.map((task, place) => [task.threadId, place])));
    return found;
  }
}

/** Whether at least `limit` items match; stops at the one that decides it. */
export function reachesCount<T>(items: Iterable<T>, limit: number, matches: (item: T) => boolean): boolean {
  let count = 0;
  if (count >= limit) return true;
  for (const item of items) if (matches(item) && ++count >= limit) return true;
  return false;
}
