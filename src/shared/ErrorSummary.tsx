import { useEffect, useRef, type MouseEvent } from 'react';
import type { SummaryItem } from '../core/form-errors';

interface Props {
  items: SummaryItem[];
  /** Increment after a failed submit to move focus to the summary. */
  focusSignal: number;
}

/** "There is a problem" box listing every error with links to the fields. */
export function ErrorSummary({ items, focusSignal }: Props) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (focusSignal === 0) return;
    // wait one frame so the summary has been rendered
    const id = requestAnimationFrame(() => box.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [focusSignal]);

  const go = (event: MouseEvent, id: string) => {
    event.preventDefault();
    const target = document.getElementById(id);
    target?.focus();
    target?.scrollIntoView({ block: 'center' });
  };

  if (!items.length) return null;
  return (
    <div
      className="alert alert--error"
      role="alert"
      tabIndex={-1}
      aria-labelledby="error-summary-title"
      ref={box}
    >
      <h2 id="error-summary-title">There is a problem</h2>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <a href={'#' + item.id} onClick={(e) => go(e, item.id)}>
              {item.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
