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
- "Label layout" (next to "Print rack labels"): choose the text direction and print a test label.

## Text direction (fixes labels that print sideways / cut off)
Some label printer drivers rotate landscape pages 90 degrees. The page is always 70 x 50 mm, so the text
is turned instead. Choose in "Label layout" (remembered in this browser):
- Rotate right 90°  (default) - use when the text prints sideways, reading bottom to top.
- Rotate left 90°   - use when it prints sideways, reading top to bottom.
- Normal            - use when it already prints upright.
"Print test label" prints one label with a border and a "TOP" mark: if the text is upright, TOP is at the
top and no border edge is cut off, the layout is correct.

## Printing tips
- Use Chrome or Edge. Choose your label printer, paper 70 x 50 mm, margins "None", scale 100%.
- "Save as PDF" in the print dialog is a good way to test without a printer.

## Files
- artifacts/blue-files/src/lib/print-label.ts              (new)
- artifacts/blue-files/src/components/label-settings.tsx   (new)
- artifacts/blue-files/src/App.tsx                         (buttons)
