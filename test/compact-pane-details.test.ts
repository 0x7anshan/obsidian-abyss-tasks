import { afterEach, describe, expect, it } from 'vitest';
import { CompactPaneAccess } from '../src/views/CompactPaneAccess';
import { freshContainer } from './helpers';

const mounted: CompactPaneAccess[] = [];

afterEach(() => {
  for (const access of mounted.splice(0)) access.reset();
});

function mount(mode: 'tasks' | 'rules' = 'tasks') {
  const layout = freshContainer();
  const left = layout.createDiv();
  const right = layout.createDiv();
  const leftButton = layout.createEl('button');
  const rightButton = layout.createEl('button');
  const access = new CompactPaneAccess({
    mode: () => mode,
    hasSelectedTask: () => false,
    captureState: () => undefined,
    allowsPaneInteraction: () => true,
  });
  access.mount({ layout, left, right, leftButton, rightButton });
  mounted.push(access);
  return { right, access };
}

describe('compact pane details collapse', () => {
  it('collapses the docked details column once and ignores repeats', () => {
    const { right, access } = mount();

    expect(access.collapseRightDetails()).toBe(true);
    expect(right.classList.contains('is-details-collapsed')).toBe(true);
    expect(access.collapseRightDetails()).toBe(false);
  });

  it('reveals collapsed details when a task selection begins', () => {
    const { right, access } = mount();
    access.collapseRightDetails();

    access.selectionChanged(true);

    expect(right.classList.contains('is-details-collapsed')).toBe(false);
  });

  it('leaves collapse to task mode only', () => {
    const { right, access } = mount('rules');

    expect(access.collapseRightDetails()).toBe(false);
    expect(right.classList.contains('is-details-collapsed')).toBe(false);
  });
});
