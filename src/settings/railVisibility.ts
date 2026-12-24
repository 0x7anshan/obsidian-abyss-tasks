import { VIEW_MODES, type ViewMode } from '../app/viewMode';

const RAIL_MODES: readonly ViewMode[] = VIEW_MODES;

/** Keeps known rail modes once, in rail order, dropping unknown or malformed entries. */
export function normalizeHiddenRailModes(value: unknown): ViewMode[] {
  if (!Array.isArray(value)) return [];
  const hidden = new Set<unknown>(value);
  return RAIL_MODES.filter((mode) => hidden.has(mode));
}

/** Adds or removes one mode while keeping the persisted order stable. */
export function setRailModeHidden(
  current: readonly ViewMode[],
  mode: ViewMode,
  hidden: boolean,
): ViewMode[] {
  const next = new Set(normalizeHiddenRailModes(current));
  if (hidden) next.add(mode);
  else next.delete(mode);
  return RAIL_MODES.filter((candidate) => next.has(candidate));
}
