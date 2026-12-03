import type { CSSProperties, ReactNode, Ref } from 'react';

interface TerminalWindowProps {
  children: ReactNode;
  title: string;
  className: string;
  style: CSSProperties;
  scrollable: boolean;
  contentRef: Ref<HTMLDivElement>;
}

export function TerminalWindow({ children, title, className, style, scrollable, contentRef }: TerminalWindowProps) {
  return (
    <div className={`terminal-window ${className}`} style={style}>
      <div className="terminal-window-title">{title}</div>
      <div
        ref={contentRef}
        className={scrollable ? 'terminal-content terminal-content-scroll' : 'terminal-content'}
        // Focusable so keyboard users can scroll it.
        tabIndex={scrollable ? 0 : undefined}
      >
        {children}
      </div>
    </div>
  );
}
