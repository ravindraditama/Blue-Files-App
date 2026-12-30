# Rack place labels (7 cm x 5 cm)

Prints the place name (for example `A01L-002`) as large, centered text on one 7 x 5 cm label per page.
No database, API or migration changes. Nothing is sent anywhere: printing happens in the browser.

## Where the buttons are
- Storage Map > open a rack > every slot tile has a small printer badge (top-right corner of the tile;
  it shows on hover, and is always visible on touch screens). Works for empty and occupied slots.
- Printer icon in each position header (L / M / R): prints every slot in that position.
- "Print rack labels": prints every slot of the open rack (L, M and R), one label per page.
  Asks for confirmation above 50 labels.
- File detail window > "Print label": prints the file's rack place (not shown for files in TRANSIT).

## Printing tips
- Use Chrome or Edge. In the print dialog choose your label printer, paper size 70 x 50 mm
  (the page size is already set to 70 x 50 mm), margins "None", scale 100%.
- "Save as PDF" in the print dialog is a good way to test without a printer.

## Files
- artifacts/blue-files/src/lib/print-label.ts   (new)
- artifacts/blue-files/src/App.tsx              (buttons)
