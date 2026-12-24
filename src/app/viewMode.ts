export const VIEW_MODES = [
  'tasks',
  'calendar',
  'projects',
  'rules',
  'statistics',
  'search',
] as const;

export type ViewMode = (typeof VIEW_MODES)[number];
