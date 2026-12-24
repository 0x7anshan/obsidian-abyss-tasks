const OVERLAY_SELECTOR = [
  '.abyss-popover',
  '.abyss-context-menu',
  '.abyss-tag-dropdown:not(.abyss-tag-dropdown--hidden)',
  '.abyss-status-popover',
  '.suggestion-container',
  '.modal-container',
  '.menu',
].join(',');

interface PointerSequence {
  readonly target: Element;
  readonly clientX: number;
  readonly clientY: number;
  readonly time: number;
  readonly outside: boolean;
}

export interface InspectorOutsideClickOptions {
  readonly root: HTMLElement;
  readonly onOutsideClick: (event: MouseEvent) => void;
}

export interface InspectorOutsideClickHandle {
  dispose(): void;
  rebind(): void;
}

function isElement(target: EventTarget | null): target is Element {
  return target != null && 'nodeType' in target && (target as Node).nodeType === 1;
}

function isOutsideTarget(root: HTMLElement, target: EventTarget | null): target is Element {
  if (!isElement(target) || root === target || root.contains(target)) return false;
  return typeof target.closest !== 'function' || target.closest(OVERLAY_SELECTOR) === null;
}

function isPlainClick(event: MouseEvent): boolean {
  return (
    event.button === 0 &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.shiftKey &&
    !event.altKey &&
    !event.defaultPrevented
  );
}

function isPlainPointer(event: PointerEvent): boolean {
  return (
    event.button === 0 &&
    event.isPrimary !== false &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

function matchesRecordedPointer(recorded: PointerSequence, event: MouseEvent): boolean {
  if (!recorded.outside || recorded.target !== event.target) return false;
  if (Math.abs(event.clientX - recorded.clientX) > 4) return false;
  if (Math.abs(event.clientY - recorded.clientY) > 4) return false;
  return Date.now() - recorded.time <= 1500;
}

class InspectorOutsideClickListener {
  private ownerDocument: Document;
  private sequence: PointerSequence | undefined;

  constructor(private readonly options: InspectorOutsideClickOptions) {
    this.ownerDocument = options.root.ownerDocument;
  }

  bind(): void {
    this.ownerDocument.addEventListener('pointerdown', this.onPointerDown, true);
    this.ownerDocument.addEventListener('click', this.onClick, true);
  }

  unbindDocument(): void {
    this.ownerDocument.removeEventListener('pointerdown', this.onPointerDown, true);
    this.ownerDocument.removeEventListener('click', this.onClick, true);
  }

  dispose(): void {
    this.unbindDocument();
    this.sequence = undefined;
  }

  rebind(): void {
    const next = this.options.root.ownerDocument;
    if (next === this.ownerDocument) return;
    this.unbindDocument();
    this.ownerDocument = next;
    this.sequence = undefined;
    this.bind();
  }

  private readonly onPointerDown = (event: PointerEvent): void => {
    const target = event.target;
    if (!isElement(target) || !isPlainPointer(event)) {
      this.sequence = undefined;
      return;
    }
    this.sequence = {
      target,
      clientX: event.clientX,
      clientY: event.clientY,
      time: Date.now(),
      outside: isOutsideTarget(this.options.root, target),
    };
  };

  private readonly onClick = (event: MouseEvent): void => {
    const recorded = this.sequence;
    this.sequence = undefined;
    if (recorded === undefined || !isPlainClick(event)) return;
    if (!isOutsideTarget(this.options.root, event.target)) return;
    if (!matchesRecordedPointer(recorded, event)) return;
    this.options.onOutsideClick(event);
  };
}

/** Reports plain clicks outside the task details panel without swallowing content events. */
export function bindInspectorOutsideClick(
  options: InspectorOutsideClickOptions,
): InspectorOutsideClickHandle {
  const listener = new InspectorOutsideClickListener(options);
  listener.bind();
  return {
    dispose: () => {
      listener.dispose();
    },
    rebind: () => {
      listener.rebind();
    },
  };
}
