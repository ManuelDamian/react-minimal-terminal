import { memo } from 'react';
import type { VisibleLine } from '../hooks/useTerminalLogic';
import type { TerminalOptions } from '../types';

interface TerminalLineProps {
  item: VisibleLine;
  cursor?: TerminalOptions['cursor'];
  promptColor?: string;
}

// memo: while one line is typing, the finished ones do not re-render.
export const TerminalLine = memo(function TerminalLine({ item, cursor, promptColor }: TerminalLineProps) {
  const { line, text, isComplete, progress } = item;

  if (progress) {
    const char = progress.char;
    return (
      <div
        className="terminal-line"
        role="progressbar"
        aria-label={line.value || 'progress'}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress.percent}
      >
        {char === '█' ? (
          // Drawn as one solid box: repeating the glyph leaves visible seams between characters.
          <span className="terminal-bar" style={{ width: `min(${progress.length}ch, 100% - 6ch)` }}>
            <span className="terminal-bar-fill" style={{ width: `${(progress.step / progress.length) * 100}%` }} />
          </span>
        ) : (
          char.repeat(progress.step)
        )}
        {` ${progress.percent}%`}
      </div>
    );
  }

  const isCommand = line.type === 'input' || line.type === 'clear';
  const prompt = line.prompt ?? (isCommand ? '$' : '');

  return (
    <div className={`terminal-line ${isCommand ? 'terminal-line-input' : 'terminal-line-text'}`}>
      {prompt && (
        <span className="terminal-prompt" style={{ color: line.promptColor || promptColor }}>
          {prompt}
        </span>
      )}
      {text}
      {!isComplete && <span className="terminal-cursor" aria-hidden="true">{line.cursor || cursor || '▋'}</span>}
    </div>
  );
});
