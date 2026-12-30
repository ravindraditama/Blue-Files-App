/**
 * Prints rack-place labels (e.g. A01L-002) on 7 cm x 5 cm paper, one label per page.
 *
 * It builds a hidden print-only sheet and a temporary @page rule, so nothing else in the
 * app changes size when the user prints other things. Everything runs in the browser.
 */

export const LABEL_WIDTH_MM = 70;
export const LABEL_HEIGHT_MM = 50;

const STYLE_ID = 'label-print-style';
const ROOT_ID = 'label-print-root';
const SVG_NS = 'http://www.w3.org/2000/svg';

function removePrintNodes() {
  document.getElementById(STYLE_ID)?.remove();
  document.getElementById(ROOT_ID)?.remove();
}

function buildLabel(place: string): HTMLElement {
  const page = document.createElement('div');
  page.className = 'label-page';

  // The text is stretched to a fixed width (textLength), so a long place name
  // still fits on the label whatever font the printer PC has.
  const length = Math.max(place.length, 1);
  const fontSize = Math.min(20, 62 / (length * 0.6));
  const textLength = Math.min(62, length * 0.6 * fontSize);

  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${LABEL_WIDTH_MM} ${LABEL_HEIGHT_MM}`);
  svg.setAttribute('width', `${LABEL_WIDTH_MM}mm`);
  svg.setAttribute('height', `${LABEL_HEIGHT_MM}mm`);

  const text = document.createElementNS(SVG_NS, 'text');
  text.setAttribute('x', String(LABEL_WIDTH_MM / 2));
  text.setAttribute('y', String(LABEL_HEIGHT_MM / 2));
  text.setAttribute('text-anchor', 'middle');
  text.setAttribute('dominant-baseline', 'central');
  text.setAttribute('font-family', 'Arial, Helvetica, sans-serif');
  text.setAttribute('font-weight', '700');
  text.setAttribute('font-size', String(fontSize));
  text.setAttribute('textLength', String(textLength));
  text.setAttribute('lengthAdjust', 'spacingAndGlyphs');
  text.setAttribute('fill', '#000');
  text.textContent = place;

  svg.appendChild(text);
  page.appendChild(svg);
  return page;
}

/** Opens the browser print dialog with one 7 x 5 cm label per place. */
export function printLabels(places: string[]): void {
  const unique = places.filter((place) => place.trim() !== '');
  if (unique.length === 0) return;
  removePrintNodes();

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
  unique.forEach((place) => root.appendChild(buildLabel(place)));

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
