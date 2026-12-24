import { afterEach, describe, expect, it } from 'vitest';
import {
  bindInspectorOutsideClick,
  type InspectorOutsideClickHandle,
} from '../src/panels/right/inspectorOutsideClick';
import { freshContainer } from './helpers';

const mountedRoots: HTMLElement[] = [];
const mountedHandles: InspectorOutsideClickHandle[] = [];
const mountedOutside: Element[] = [];

afterEach(() => {
  for (const handle of mountedHandles.splice(0)) handle.dispose();
  for (const element of mountedOutside.splice(0)) element.remove();
  for (const root of mountedRoots.splice(0)) root.remove();
});

interface OutsideClickHarness {
  readonly root: HTMLElement;
  readonly outside: HTMLElement;
  readonly clicks: MouseEvent[];
  readonly dispose: () => void;
  readonly click: (target: Element, init?: MouseEventInit) => void;
}

function mountOutsideClick(): OutsideClickHarness {
  const root = freshContainer();
  activeDocument.body.append(activeDocument.adoptNode(root));
  const outside = activeDocument.body.createDiv();
  mountedOutside.push(outside);
  const clicks: MouseEvent[] = [];
  const handle = bindInspectorOutsideClick({
    root,
    onOutsideClick: (event) => clicks.push(event),
  });
  mountedRoots.push(root);
  mountedHandles.push(handle);
  return {
    root,
    outside,
    clicks,
    dispose: () => {
      handle.dispose();
    },
    click: (target, init = {}) => {
      const pointerInit: MouseEventInit = {
        bubbles: true,
        button: 0,
        clientX: 4,
        clientY: 4,
        ...init,
      };
      target.dispatchEvent(new MouseEvent('pointerdown', pointerInit));
      target.dispatchEvent(new MouseEvent('click', pointerInit));
    },
  };
}

describe('inspector outside click', () => {
  it('reports a plain click outside the details panel', () => {
    const { outside, clicks, click } = mountOutsideClick();
    const button = outside.createEl('button');

    click(button);

    expect(clicks).toHaveLength(1);
  });

  it('ignores clicks inside the details panel, including blank areas', () => {
    const { root, clicks, click } = mountOutsideClick();
    const section = root.createDiv({ cls: 'abyss-right-section' });
    const content = section.createDiv({ cls: 'abyss-task-title' });

    click(root);
    click(section);
    click(content);

    expect(clicks).toHaveLength(0);
  });

  it('ignores modified clicks, non-primary buttons, drags and clicks without a pointer start', () => {
    const { outside, clicks, click } = mountOutsideClick();

    click(outside, { ctrlKey: true });
    click(outside, { button: 1 });
    outside.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, button: 0, clientX: 4 }));
    outside.dispatchEvent(new MouseEvent('click', { bubbles: true, button: 0, clientX: 80 }));
    outside.dispatchEvent(new MouseEvent('click', { bubbles: true, button: 0 }));
    expect(clicks).toHaveLength(0);
  });

  it('ignores clicks that start inside the details panel and end outside', () => {
    const { root, outside, clicks } = mountOutsideClick();

    root.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, button: 0 }));
    outside.dispatchEvent(new MouseEvent('click', { bubbles: true, button: 0 }));

    expect(clicks).toHaveLength(0);
  });

  it.each([
    '.abyss-popover',
    '.abyss-context-menu',
    '.abyss-status-popover',
    '.suggestion-container',
    '.modal-container',
    '.menu',
  ])('ignores clicks inside the floating surface %s', (selector) => {
    const { clicks, click } = mountOutsideClick();
    const surface = activeDocument.body.createDiv({ cls: selector.slice(1) });
    mountedOutside.push(surface);
    const option = surface.createDiv();

    click(option);

    expect(clicks).toHaveLength(0);
  });

  it('stops reporting after disposal', () => {
    const { outside, clicks, dispose, click } = mountOutsideClick();

    dispose();
    click(outside);

    expect(clicks).toHaveLength(0);
  });
});
