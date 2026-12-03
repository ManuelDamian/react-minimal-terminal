import {
  Children,
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ForwardRefExoticComponent, ReactNode, RefAttributes } from 'react';
import type { TerminalHandle, TerminalLine as LineData, TerminalOptions, TerminalSize, TerminalTheme } from '../types';
import { useTerminalLogic } from '../hooks/useTerminalLogic';
import { TerminalLine } from './TerminalLine';
import { TerminalWindow } from './TerminalWindow';
import '../styles/index.css';

// --- DECLARATIVE SUB-COMPONENTS ---

// Each one renders a hidden marker holding its data. The Terminal reads the markers
// in DOM order, so order, updates, removals and wrapper components all work.
const SyncContext = createContext<(() => void) | null>(null);

type LineProps = Partial<LineData> & { children?: ReactNode };

function useMarker({ children, ...props }: LineProps, type?: LineData['type']) {
  const sync = useContext(SyncContext);
  if (!sync) throw new Error('Terminal components must be wrapped in <Terminal />');
  useEffect(() => {
    sync();
    // On unmount the marker is already gone from the DOM when this runs.
    return () => sync();
  });
  const text = Children.toArray(children)
    .filter((child) => typeof child === 'string' || typeof child === 'number')
    .join('');
  const data: LineData = { type, ...props, value: text || props.value || '' };
  return <span hidden data-terminal-line={JSON.stringify(data)} />;
}

function Line(props: LineProps) {
  return useMarker(props);
}
function Progress(props: LineProps) {
  return useMarker(props, 'progress');
}
function Text(props: LineProps) {
  return useMarker(props, 'text');
}

// --- MAIN COMPONENT ---

export interface TerminalProps {
  children?: ReactNode;
  lines?: LineData[];
  options?: TerminalOptions;
  theme?: TerminalTheme;
  mode?: 'dark' | 'light';
  title?: string;
  size?: TerminalSize;
  className?: string;
  autoExpanding?: boolean;
}

export type TerminalComponent = ForwardRefExoticComponent<TerminalProps & RefAttributes<TerminalHandle>> & {
  Line: typeof Line;
  Progress: typeof Progress;
  Text: typeof Text;
};

const sizeStyles: Record<TerminalSize, { width: string; height: string; padding: string }> = {
  S: { width: '500px', height: '250px', padding: '60px 30px 20px' },
  M: { width: '750px', height: '450px', padding: '75px 45px 35px' },
  L: { width: '1000px', height: '650px', padding: '90px 60px 40px' },
};

const TerminalInner = forwardRef<TerminalHandle, TerminalProps>(({
  children,
  lines,
  options = {},
  theme,
  mode = 'dark',
  title = 'bash',
  size = 'M',
  className = '',
  autoExpanding = true,
}, ref) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [childrenKey, setChildrenKey] = useState('[]');

  const sync = useCallback(() => {
    const markers = contentRef.current?.querySelectorAll('[data-terminal-line]');
    if (!markers) return;
    // Setting the same string is a no-op, so this cannot loop.
    setChildrenKey(`[${Array.from(markers, (el) => el.getAttribute('data-terminal-line')).join(',')}]`);
  }, []);

  const propsKey = useMemo(() => lines && JSON.stringify(lines), [lines]);
  const { visibleLines, clear } = useTerminalLogic(propsKey ?? childrenKey, options);

  useImperativeHandle(ref, () => ({ clear }), [clear]);

  useEffect(() => {
    const content = contentRef.current;
    if (!autoExpanding && content) content.scrollTop = content.scrollHeight;
  }, [visibleLines, autoExpanding]);

  const { width, height, padding } = sizeStyles[size];
  const dark = mode === 'dark';

  return (
    <SyncContext.Provider value={sync}>
      <TerminalWindow
        title={title}
        className={className}
        scrollable={!autoExpanding}
        contentRef={contentRef}
        style={{
          backgroundColor: theme?.bg || (dark ? '#252a33' : '#ffffff'),
          color: theme?.text || (dark ? '#eee' : '#1d1d1f'),
          width,
          padding,
          minHeight: height,
          height: autoExpanding ? 'auto' : height,
        }}
      >
        {visibleLines.map((item, index) => (
          <TerminalLine key={index} item={item} cursor={options.cursor} promptColor={options.promptColor} />
        ))}
        {children}
      </TerminalWindow>
    </SyncContext.Provider>
  );
});
TerminalInner.displayName = 'Terminal';

export const Terminal: TerminalComponent = /* @__PURE__ */ Object.assign(TerminalInner, { Line, Progress, Text });
