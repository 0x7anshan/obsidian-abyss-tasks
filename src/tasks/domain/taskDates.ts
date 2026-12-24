import type { LocalDate, TaskPlanning, TaskStatus } from './types';

/** The planning dates used by a task's current status. */
export interface TaskDateSubject {
  readonly status: TaskStatus;
  readonly planning: TaskPlanning;
}

/**
 * A done task's completion date takes the place of its due date for presentation and date logic.
 * The persisted planning keeps the original due date so unchecking restores it.
 */
export function effectiveTaskDue(task: TaskDateSubject): LocalDate | undefined {
  return task.status === 'done' && task.planning.completion !== undefined
    ? task.planning.completion
    : task.planning.due;
}

/** A completed task's effective dates come from its completion stamp, so date gestures stay off. */
export function taskDatesLocked(task: TaskDateSubject): boolean {
  return task.status === 'done' && task.planning.completion !== undefined;
}

export function effectiveTaskPlanning<T extends TaskPlanning>(status: TaskStatus, planning: T): T {
  if (status !== 'done' || planning.completion === undefined) return planning;
  const due = planning.completion;
  if (planning.start === undefined || planning.start <= due) return { ...planning, due };
  const rest = { ...planning } as { -readonly [K in keyof T]: T[K] };
  delete rest.start;
  return { ...rest, due };
}
