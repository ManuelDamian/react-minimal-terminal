import { useCallback, useEffect, useRef, useState } from 'react';
import type { TerminalLine, TerminalOptions } from '../types';

export interface VisibleLine {
  line: TerminalLine;
  text: string;
  isComplete: boolean;
  progress?: { char: string; step: number; length: number; percent: number };
}

/**
 * Runs the animation. `linesKey` is the JSON of the lines, so the sequence
 * restarts only when their content changes, not on every new array identity.
 */
export function useTerminalLogic(linesKey: string, options: TerminalOptions) {
  const [visibleLines, setVisibleLines] = useState<VisibleLine[]>([]);
  const optionsRef = useRef(options);
  optionsRef.current = options;
  const stopRef = useRef(() => {});

  useEffect(() => {
    const lines: TerminalLine[] = JSON.parse(linesKey);
    setVisibleLines([]);
    if (lines.length === 0) return;

    // Clearing the pending timeout is enough to cancel: its promise never resolves.
    let timer: ReturnType<typeof setTimeout>;
    const wait = (ms: number) => new Promise<void>((resolve) => { timer = setTimeout(resolve, ms); });
    const stop = () => clearTimeout(timer);
    stopRef.current = stop;

    const push = (item: VisibleLine) => setVisibleLines((prev) => [...prev, item]);
    const patchLast = (patch: Partial<VisibleLine>) =>
      setVisibleLines((prev) => [...prev.slice(0, -1), { ...prev[prev.length - 1], ...patch }]);

    const run = async () => {
      const config = optionsRef.current;
      const typeDelay = config.typeDelay ?? 90;
      const lineDelay = config.lineDelay ?? 1500;

      await wait(config.startDelay ?? 600);

      for (const line of lines) {
        const type = line.type ?? 'text';
        const charDelay = line.typeDelay ?? typeDelay;

        if (type === 'input' || type === 'clear') {
          // Array.from keeps emojis and other surrogate pairs in one piece.
          const chars = Array.from(type === 'clear' ? 'clear' : line.value ?? '');
          push({ line, text: '', isComplete: false });
          let text = '';
          for (const char of chars) {
            await wait(charDelay);
            text += char;
            patchLast({ text });
          }
          patchLast({ isComplete: true });
        } else if (type === 'progress') {
          const length = Math.max(1, Math.floor(line.progressLength ?? config.progressLength ?? 40) || 1);
          const target = Math.min(100, Math.max(0, line.percent ?? line.progressPercent ?? config.progressPercent ?? 100));
          const steps = Math.round((length * target) / 100);
          const char = line.progressChar || config.progressChar || '█';
          push({ line, text: '', isComplete: steps === 0, progress: { char, step: 0, length, percent: 0 } });
          for (let step = 1; step <= steps; step++) {
            await wait(charDelay);
            const percent = step === steps ? Math.round(target) : Math.round((step / length) * 100);
            patchLast({ progress: { char, step, length, percent }, isComplete: step === steps });
          }
        } else {
          push({ line, text: line.value ?? '', isComplete: true });
        }

        await wait(line.delay ?? lineDelay);
        if (type === 'clear') setVisibleLines([]);
      }

      const last = lines[lines.length - 1];
      if (last.type === 'clear') return;
      if (last.value?.toLowerCase().trim() === 'clear') {
        await wait(lineDelay);
        setVisibleLines([]);
      } else {
        push({ line: { value: '', type: 'input' }, text: '', isComplete: false });
      }
    };

    run();
    return stop;
  }, [linesKey]);

  const clear = useCallback(() => {
    stopRef.current();
    setVisibleLines([]);
  }, []);

  return { visibleLines, clear };
}
