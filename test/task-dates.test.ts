import { describe, expect, it } from 'vitest';
import { effectiveTaskDue, effectiveTaskPlanning, localDate, taskDatesLocked } from '../src/tasks';

const openPlanning = {
  start: localDate('2026-10-02'),
  due: localDate('2026-10-09'),
};

const completedPlanning = {
  ...openPlanning,
  completion: localDate('2026-10-06'),
};

describe('effective task dates', () => {
  it('uses the completion date in place of the due date for a done task', () => {
    expect(effectiveTaskDue({ status: 'done', planning: completedPlanning })).toBe('2026-10-06');
    expect(effectiveTaskDue({ status: 'open', planning: completedPlanning })).toBe('2026-10-09');
    expect(effectiveTaskDue({ status: 'done', planning: openPlanning })).toBe('2026-10-09');
  });

  it('replaces due and drops a start beyond completion without changing the source planning', () => {
    const planning = effectiveTaskPlanning('done', completedPlanning);

    expect(planning).toEqual({
      start: localDate('2026-10-02'),
      due: localDate('2026-10-06'),
      completion: localDate('2026-10-06'),
    });
    expect(completedPlanning.due).toBe('2026-10-09');

    expect(
      effectiveTaskPlanning('done', {
        start: localDate('2026-10-08'),
        due: localDate('2026-10-09'),
        completion: localDate('2026-10-06'),
      }),
    ).toEqual({ due: localDate('2026-10-06'), completion: localDate('2026-10-06') });
  });

  it('keeps the original planning while the task is not completed', () => {
    expect(effectiveTaskPlanning('open', completedPlanning)).toBe(completedPlanning);
  });

  it('locks date gestures only while a completion stamp owns the effective due date', () => {
    expect(taskDatesLocked({ status: 'done', planning: completedPlanning })).toBe(true);
    expect(taskDatesLocked({ status: 'done', planning: openPlanning })).toBe(false);
    expect(taskDatesLocked({ status: 'open', planning: completedPlanning })).toBe(false);
  });
});
