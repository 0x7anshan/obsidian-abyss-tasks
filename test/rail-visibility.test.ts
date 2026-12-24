import { describe, expect, it } from 'vitest';
import { normalizeHiddenRailModes, setRailModeHidden } from '../src/settings/railVisibility';

describe('rail visibility settings', () => {
  it.each([undefined, null, 'calendar', { 0: 'calendar' }])(
    'normalizes malformed value %j to an empty list',
    (value) => {
      expect(normalizeHiddenRailModes(value)).toEqual([]);
    },
  );

  it('keeps known modes once in rail order', () => {
    expect(normalizeHiddenRailModes(['search', 'calendar', 'search', 'future', 7])).toEqual([
      'calendar',
      'search',
    ]);
  });

  it('adds and removes a mode without disturbing the stored order', () => {
    expect(setRailModeHidden([], 'search', true)).toEqual(['search']);
    expect(setRailModeHidden(['search'], 'calendar', true)).toEqual(['calendar', 'search']);
    expect(setRailModeHidden(['calendar', 'search'], 'calendar', false)).toEqual(['search']);
    expect(setRailModeHidden(['calendar'], 'calendar', false)).toEqual([]);
  });
});
