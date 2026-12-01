export const REBUILD_COOLDOWN_MS = 2 * 60 * 1000;

/** Evita lanzar dos builds seguidos desde el botón del panel. */
export function canRequestRebuild(
  lastRequestedAt: number | null,
  now = Date.now(),
): boolean {
  if (!lastRequestedAt) return true;
  return now - lastRequestedAt >= REBUILD_COOLDOWN_MS;
}

export function rebuildWaitMinutes(
  lastRequestedAt: number,
  now = Date.now(),
): number {
  const remaining = REBUILD_COOLDOWN_MS - (now - lastRequestedAt);
  return Math.max(1, Math.ceil(remaining / 60_000));
}
