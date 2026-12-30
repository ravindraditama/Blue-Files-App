/**
 * Prints rack-place labels (e.g. A01L-002) on 7 cm x 5 cm paper, one label per page.
 *
 * It builds a hidden print-only sheet and a temporary @page rule, so nothing else in the
 * app changes size when the user prints other things. Everything runs in the browser.
 *
 * Label printer drivers differ in how they turn a landscape page, so the text direction is a
 * setting (remembered in this browser): the page is always 70 x 50 mm, only the text is rotated.
 */

export const LABEL_WIDTH_MM = 70;
export const LABEL_HEIGHT_MM = 50;

export type LabelMode = 'rotate-right' | 'rotate-left' | 'normal';

export const LABEL_MODES: { value: LabelMode; title: string; hint: string }[] = [
  { value: 'rotate-right', title: 'Rotate right 90°', hint: 'Text turned clockwise. Use this when it prints sideways, reading from bottom to top.' },
  { value: 'rotate-left', title: 'Rotate left 90°', hint: 'Text turned counter-clockwise. Use this when it prints sideways, reading from top to bottom.' },
  { value: 'normal', title: 'Normal (no rotation)', hint: 'Text stays horizontal. Use this when it already prints upright.' },
];

const MODE_KEY = 'blue-files:label-mode';
const DEFAULT_MODE: LabelMode = 'rotate-right';

export function getLabelMode(): LabelMode {
  try {
    const value = window.localStorage.getItem(MODE_KEY);
    if (value === 'rotate-right' || value === 'rotate-left' || value === 'normal') return value;
  } catch {
    // Storage can be unavailable (private mode); the default is used.
  }
  return DEFAULT_MODE;
}

export function setLabelMode(mode: LabelMode): void {
  try {
    window.localStorage.setItem(MODE_KEY, mode);
  } catch {
    // Remembering the choice is optional.
  }
}

const STYLE_ID = 'label-print-style';
const ROOT_ID = 'label-print-root';
const SVG_NS = 'http://www.w3.org/2000/svg';

function removePrintNodes() {
  document.getElementById(STYLE_ID)?.remove();
  document.getElementById(ROOT_ID)?.remove();
}

function svgEl(name: string, attrs: Record<string, string>): SVGElement {
  const el = document.createElementNS(SVG_NS, name);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  return el;
}

function buildLabel(place: string, mode: LabelMode, test: boolean): HTMLElement {
  const page = document.createElement('div');
  page.className = 'label-page';

  const rotation = mode === 'rotate-right' ? 90 : mode === 'rotate-left' ? -90 : 0;
  // Length available along the text direction, with a 3 mm margin on both ends.
  const available = (rotation === 0 ? LABEL_WIDTH_MM : LABEL_HEIGHT_MM) - 6;
  // The text is stretched to a fixed width (textLength), so a long place name
  // still fits on the label whatever font the printer PC has.
  const length = Math.max(place.length, 1);
  const fontSize = Math.min(20, available / (length * 0.6));
  const textLength = Math.min(available, length * 0.6 * fontSize);

  const svg = svgEl('svg', {
    viewBox: `0 0 ${LABEL_WIDTH_MM} ${LABEL_HEIGHT_MM}`,
    width: `${LABEL_WIDTH_MM}mm`,
    height: `${LABEL_HEIGHT_MM}mm`,
  });

  const group = svgEl('g', { transform: `translate(${LABEL_WIDTH_MM / 2} ${LABEL_HEIGHT_MM / 2}) rotate(${rotation})` });
  const text = svgEl('text', {
    x: '0', y: '0', 'text-anchor': 'middle', 'dominant-baseline': 'central',
    'font-family': 'Arial, Helvetica, sans-serif', 'font-weight': '700',
    'font-size': String(fontSize), textLength: String(textLength), lengthAdjust: 'spacingAndGlyphs', fill: '#000',
  });
  text.textContent = place;
  group.appendChild(text);

  if (test) {
    // A border shows at a glance whether any edge is cut off; the arrow shows which way is up.
    svg.appendChild(svgEl('rect', {
      x: '0.4', y: '0.4', width: String(LABEL_WIDTH_MM - 0.8), height: String(LABEL_HEIGHT_MM - 0.8),
      fill: 'none', stroke: '#000', 'stroke-width': '0.4',
    }));
    const cross = rotation === 0 ? LABEL_HEIGHT_MM : LABEL_WIDTH_MM;
    const top = svgEl('text', {
      x: '0', y: String(-(cross / 2) + 6), 'text-anchor': 'middle', 'dominant-baseline': 'central',
      'font-family': 'Arial, Helvetica, sans-serif', 'font-weight': '700', 'font-size': '3.2', fill: '#000',
    });
    top.textContent = '▲ TOP';
    group.appendChild(top);
  }

  svg.appendChild(group);
  page.appendChild(svg);
  return page;
}

/** Opens the browser print dialog with one 7 x 5 cm label per place. */
export function printLabels(places: string[], options: { mode?: LabelMode; test?: boolean } = {}): void {
  const list = places.filter((place) => place.trim() !== '');
  if (list.length === 0) return;
  removePrintNodes();
  const mode = options.mode ?? getLabelMode();

  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    @page { size: ${LABEL_WIDTH_MM}mm ${LABEL_HEIGHT_MM}mm; margin: 0; }
    @media screen { #${ROOT_ID} { display: none; } }
    @media print {
      html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; }
      body > *:not(#${ROOT_ID}) { display: none !important; }
      #${ROOT_ID} { display: block; }
      .label-page {
        width: ${LABEL_WIDTH_MM}mm; height: ${LABEL_HEIGHT_MM}mm; overflow: hidden;
        display: flex; align-items: center; justify-content: center;
        break-after: page; page-break-after: always;
      }
      .label-page:last-child { break-after: auto; page-break-after: auto; }
      .label-page svg { display: block; }
    }
  `;

  const root = document.createElement('div');
  root.id = ROOT_ID;
  list.forEach((place) => root.appendChild(buildLabel(place, mode, Boolean(options.test))));

  document.head.appendChild(style);
  document.body.appendChild(root);

  const cleanup = () => {
    window.removeEventListener('afterprint', cleanup);
    removePrintNodes();
  };
  window.addEventListener('afterprint', cleanup);
  // Let the browser lay out the new nodes before the dialog opens.
  requestAnimationFrame(() => requestAnimationFrame(() => window.print()));
}

/** One label with a border and a "TOP" arrow, to check the direction on the real printer. */
export function printTestLabel(): void {
  printLabels(['A01L-002'], { test: true });
}
