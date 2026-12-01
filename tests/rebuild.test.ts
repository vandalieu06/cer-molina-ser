import { describe, expect, it } from "vitest";

import {
  canRequestRebuild,
  REBUILD_COOLDOWN_MS,
  rebuildWaitMinutes,
} from "../src/lib/admin/rebuild-policy";

const NOW = 1_700_000_000_000;

describe("cooldown del rebuild", () => {
  it("permite el primer rebuild", () => {
    expect(canRequestRebuild(null, NOW)).toBe(true);
    expect(canRequestRebuild(0, NOW)).toBe(true);
  });

  it("bloquea dos rebuilds seguidos", () => {
    expect(canRequestRebuild(NOW - 30_000, NOW)).toBe(false);
    expect(rebuildWaitMinutes(NOW - 30_000, NOW)).toBe(2);
  });

  it("vuelve a permitir al pasar el cooldown", () => {
    expect(canRequestRebuild(NOW - REBUILD_COOLDOWN_MS, NOW)).toBe(true);
    expect(rebuildWaitMinutes(NOW - 60_000, NOW)).toBe(1);
  });
});
