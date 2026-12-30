import { useEffect, useRef, useState } from 'react';
import { Printer, Settings2 } from 'lucide-react';
import { LABEL_MODES, getLabelMode, printTestLabel, setLabelMode, type LabelMode } from '@/lib/print-label';

/** Small menu to choose the text direction of printed labels and print a test label. */
export function LabelSettings() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<LabelMode>(() => getLabelMode());
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const choose = (value: LabelMode) => {
    setMode(value);
    setLabelMode(value);
  };

  return (
    <div ref={boxRef} className="relative">
      <button data-testid="button-label-settings" aria-expanded={open} onClick={() => setOpen((current) => !current)} title="Label text direction (7 x 5 cm)" className="inline-flex h-7 items-center gap-1.5 rounded-md border border-slate-700 px-2.5 text-[11px] font-semibold text-slate-300 hover:bg-slate-800">
        <Settings2 className="h-3.5 w-3.5" />Label layout
      </button>
      {open && (
        <div data-testid="panel-label-settings" className="absolute right-0 top-9 z-30 w-[300px] max-w-[calc(100vw-2rem)] rounded-xl border border-slate-700 bg-[#131d2b] p-3.5 shadow-2xl">
          <div className="text-xs font-bold text-slate-100">Label layout</div>
          <p className="mt-0.5 text-[11px] text-slate-500">Paper 70 × 50 mm. Choose how the text is turned, then print a test label.</p>
          <div className="mt-3 space-y-1.5">
            {LABEL_MODES.map((item) => (
              <label key={item.value} className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-2.5 transition ${mode === item.value ? 'border-sky-400/60 bg-sky-500/10' : 'border-slate-700 bg-[#0d1521] hover:border-slate-600'}`}>
                <input data-testid={`radio-label-${item.value}`} type="radio" name="label-mode" checked={mode === item.value} onChange={() => choose(item.value)} className="mt-0.5 accent-sky-400" />
                <span><span className="block text-xs font-semibold text-slate-100">{item.title}</span><span className="mt-0.5 block text-[11px] leading-4 text-slate-500">{item.hint}</span></span>
              </label>
            ))}
          </div>
          <button data-testid="button-print-test-label" onClick={() => printTestLabel()} className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-sky-500 text-xs font-bold text-slate-950 hover:bg-sky-400"><Printer className="h-3.5 w-3.5" />Print test label</button>
          <p className="mt-2 text-[11px] leading-4 text-slate-500">The test label has a border and a “▲ TOP” mark. If the text reads upright, the top mark is at the top and no border edge is cut off, this layout is correct.</p>
        </div>
      )}
    </div>
  );
}
