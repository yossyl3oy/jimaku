// Puts jimaku's on/off button in the player's control bar (just left of the CC button), or in Shorts in the controls
// over the video (just left of their CC button). YouTube's own CC button is left alone. X's players (src/x/) build
// their buttons from the same pieces (createToggle, renderToggle). Like the CC button, the icon shows the state itself:
// a white plate while on and a transparent frame while off (YouTube's current player no longer
// draws the red underline under pressed buttons). The character on it follows the language translated into.

import { buttonGlyphOf, type ButtonGlyph } from '@jimaku/core/button-glyph.ts';
import { t } from '../shared/i18n.ts';

const BUTTON_CLASS = 'jimaku-toggle';
const SVG_NS = 'http://www.w3.org/2000/svg';
// Read when the script loads, in the browser's language
const LABEL = t('toggleLabel');

const createSvgElement = (name: string, attributes: Record<string, string>) => {
  const element = document.createElementNS(SVG_NS, name);
  Object.entries(attributes).forEach(([k, v]) => element.setAttribute(k, v));
  return element;
};

// The same size and place as the CC button's plate
const BOARD = { x: '1', y: '3', width: '22', height: '18', rx: '2' };

// The character stays the same size in both states (see button-glyph.ts for the sizes)
const createGlyph = ({ text, fontSize, y, fontFamily }: ButtonGlyph, fill: string) => {
  const glyph = createSvgElement('text', {
    x: '12',
    y: String(y),
    'text-anchor': 'middle',
    'font-size': String(fontSize),
    'font-weight': '700',
    'font-family': fontFamily,
    fill,
  });
  glyph.textContent = text;
  return glyph;
};

// On: a white plate with the character cut out. Off: a 2px white frame on a transparent background with the
// character in white, the frame drawn like the CC button's (rounded outside, square inside).
// Sized 24x24 like the CC button (size, when given: as big as the icon of X's CC button). YouTube enforces Trusted
// Types, so innerHTML isn't used.
const createIcon = (pressed: boolean, glyph: ButtonGlyph, shadow: boolean, size = 24) => {
  const svg = createSvgElement('svg', { viewBox: '0 0 24 24', width: String(size), height: String(size) });
  // The shadow of the icons in Shorts' controls (measured)
  if (shadow) svg.style.filter = 'drop-shadow(rgba(0, 0, 0, 0.8) 0px 0px 1px)';
  if (pressed) {
    const mask = createSvgElement('mask', { id: 'jimaku-toggle-mask' });
    mask.append(createSvgElement('rect', { ...BOARD, fill: '#fff' }), createGlyph(glyph, '#000'));
    svg.append(mask, createSvgElement('rect', { ...BOARD, fill: '#fff', mask: 'url(#jimaku-toggle-mask)' }));
  } else {
    const frame = createSvgElement('rect', {
      x: '2',
      y: '4',
      width: '20',
      height: '16',
      rx: '1',
      fill: 'none',
      stroke: '#fff',
      'stroke-width': '2',
    });
    svg.append(frame, createGlyph(glyph, '#fff'));
  }
  return svg;
};

export type ButtonSlot = { before: string; className: string; shadow: boolean };

// onApproach and onPress come a moment before the click, so what the click needs can be made ready (see main.ts):
// onApproach when the pointer or the focus reaches the button, onPress when the pointer goes down on it
export type ToggleHandlers = { onClick: () => void; onApproach?: () => void; onPress?: () => void };

export const createToggle = ({ onClick, onApproach, onPress }: ToggleHandlers, className: string) => {
  const button = document.createElement('button');
  button.className = `${className} ${BUTTON_CLASS}`;
  // Shorts' controls let the pointer through to the video except on their buttons
  button.style.pointerEvents = 'all';
  button.setAttribute('aria-label', LABEL);
  button.title = LABEL;
  button.addEventListener('click', (event) => {
    // So the click doesn't reach the player (play/pause)
    event.stopPropagation();
    // Only the user turns jimaku on, since it spends the ChatGPT plan's usage: a script on the page can call click()
    // on the button too. A click or Enter / Space from the user is trusted
    if (!event.isTrusted) return;
    onClick();
  });
  // From the user only, like the click: a script on the page can dispatch these events too. (It can move the focus
  // here for real, which is why onApproach must not do anything a page shouldn't be able to cause.)
  const fromUser = (handler?: () => void) => (event: Event) => {
    if (event.isTrusted) handler?.();
  };
  button.addEventListener('pointerenter', fromUser(onApproach));
  button.addEventListener('focus', fromUser(onApproach));
  // The main button only, as for a click
  button.addEventListener('pointerdown', (event) => {
    if (event.button === 0) fromUser(onPress)(event);
  });
  return button;
};

// As faint as YouTube's CC icon for a video without captions (measured)
const UNAVAILABLE_OPACITY = '0.3';

// Dims the button for a video without captions. It stays a button that can be focused (aria-disabled, not disabled);
// what its click then does is up to the caller
const renderUnavailable = (button: HTMLButtonElement, unavailable: boolean) => {
  button.setAttribute('aria-disabled', String(unavailable));
  const icon = button.querySelector('svg');
  if (icon) icon.style.opacity = unavailable ? UNAVAILABLE_OPACITY : '';
};

// Swaps the icon only when the state or the language changes, since sync runs again and again
export const renderToggle = (button: HTMLButtonElement, pressed: boolean, language: string, shadow: boolean, size?: number) => {
  const state = String(pressed);
  if (button.getAttribute('aria-pressed') === state && button.dataset.language === language) return;
  button.setAttribute('aria-pressed', state);
  button.dataset.language = language;
  button.replaceChildren(createIcon(pressed, buttonGlyphOf(language), shadow, size));
};

export type ToggleState = { pressed: boolean; language: string; unavailable: boolean };

// Each sync(state, slot) call checks the button is in the slot's controls and syncs its pressed state, its character
// (language is the one translated into) and whether it is dimmed (unavailable: the video has no captions). The slot is
// the watch page's or the Shorts' one.
// YouTube sometimes rebuilds the control bar, so put the button back if it's missing.
export const createToggleButton = (handlers: ToggleHandlers) => {
  let button: HTMLButtonElement | null = null;

  return {
    sync({ pressed, language, unavailable }: ToggleState, slot: ButtonSlot) {
      const before = document.querySelector<HTMLElement>(slot.before);
      if (!before?.parentElement) return;
      if (!button || button.nextElementSibling !== before) {
        button?.remove();
        button = createToggle(handlers, slot.className);
        before.parentElement.insertBefore(button, before);
      }
      renderToggle(button, pressed, language, slot.shadow);
      renderUnavailable(button, unavailable);
    },
    remove() {
      button?.remove();
      button = null;
    },
  };
};
