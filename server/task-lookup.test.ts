import { describe, expect, it } from "vitest";

import { reachesCount, ThreadPositions } from "./task-lookup.ts";

type Row = { threadId: string; busy?: boolean };
const rows = (count: number): Row[] => Array.from({ length: count }, (_, i) => ({ threadId: `t${i}` }));

describe("finding a conversation by its id", () => {
  it("answers as a plain search does while the list changes in place", () => {
    const list = rows(50), places = new ThreadPositions<Row>();
    const check = () => { for (const id of ["t0", "t7", "t49", "new", "gone"]) expect(places.find(list, id)).toBe(list.find((row) => row.threadId === id)); };
    check();
    list.unshift({ threadId: "new" });
    check();
    list.splice(3, 5);
    check();
    list.reverse();
    check();
    list[0] = { threadId: "gone" };
    check();
    list.length = 0;
    check();
    expect(places.find(undefined, "t0")).toBeUndefined();
  });

  it("walks a long list once, not once per conversation", () => {
    let reads = 0;
    const list = rows(8_000).map(({ threadId }) => ({ get threadId() { reads += 1; return threadId; } }));
    const places = new ThreadPositions<{ readonly threadId: string }>();
    for (let i = 0; i < list.length; i++) places.find(list, `t${i}`);
    expect(reads).toBeLessThan(list.length * 5);
  });
});

describe("reaching a count", () => {
  it("is what counting every match and comparing says", () => {
    for (let busy = 0; busy <= 5; busy++) for (let limit = 0; limit <= 5; limit++) {
      const list = rows(20).map((row, i) => ({ ...row, busy: i % 4 === 0 && i / 4 < busy }));
      expect(reachesCount(list, limit, (row) => row.busy)).toBe(list.filter((row) => row.busy).length >= limit);
    }
  });

  it("stops at the item that decides it", () => {
    const seen: string[] = [];
    expect(reachesCount(rows(10), 2, (row) => { seen.push(row.threadId); return true; })).toBe(true);
    expect(seen).toEqual(["t0", "t1"]);
  });
});
