import { uiText } from '../languages/messages';
import type { TaskPlanning } from '../tasks';

export type PlanningDateField = 'due' | 'start';
type PlanningDateOrderIssue = 'due-before-start' | 'start-after-due';

function planningDateOrderIssue(
  planning: Pick<TaskPlanning, 'start' | 'due'>,
  field: PlanningDateField,
  value: string,
): PlanningDateOrderIssue | undefined {
  if (value === '') return undefined;
  if (field === 'due') {
    return planning.start !== undefined && value < planning.start ? 'due-before-start' : undefined;
  }
  return planning.due !== undefined && value > planning.due ? 'start-after-due' : undefined;
}

export function planningDateValidationMessage(
  planning: Pick<TaskPlanning, 'start' | 'due'>,
  field: PlanningDateField,
  value: string,
): string | undefined {
  const issue = planningDateOrderIssue(planning, field, value);
  if (issue === 'due-before-start') return uiText('dateBeforeStart');
  if (issue === 'start-after-due') return uiText('startAfterDue');
  return undefined;
}
