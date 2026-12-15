// Blank-home click classification, same rules as the upstream whale
// (dsh-client-ui-brand-official PixelWhale.tsx): primary click inside the frame,
// not inside a control, not ending a text selection anchored in the frame.
export const CONTROLS =
  'button, a, input, textarea, select, label, [contenteditable], [role="button"], [role="dialog"], [role="menu"], [role="listbox"], [data-composer-card]';

export function isBlankClick({ button, frame, target, selection }) {
  return (
    button === 0 &&
    frame.contains(target) &&
    target.closest(CONTROLS) === null &&
    !(selection !== null && selection !== undefined && !selection.isCollapsed && frame.contains(selection.anchorNode))
  );
}
