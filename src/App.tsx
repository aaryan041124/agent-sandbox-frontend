import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Outlet, useLocation, useMatches } from 'react-router';
import { logout, useSession } from './core/auth';

export interface RouteHandle {
  title?: string;
}

/** App shell: skip link, header, main landmark, footer and route-change focus/announcements. */
export function App() {
  const { isAuthenticated, fullName } = useSession();
  const location = useLocation();
  const matches = useMatches();
  const mainRef = useRef<HTMLElement>(null);
  /** Screen-reader announcement of the new page after each navigation. */
  const [announcement, setAnnouncement] = useState('');

  const title = [...matches]
    .reverse()
    .map((m) => (m.handle as RouteHandle | undefined)?.title)
    .find(Boolean);

  useEffect(() => {
    if (title) document.title = title;
    window.scrollTo(0, 0);
    // wait for the new page to render, then move focus to its heading (WCAG 2.4.3 / 4.1.3)
    const t = setTimeout(() => {
      const h1 = mainRef.current?.querySelector<HTMLElement>('h1');
      h1?.setAttribute('tabindex', '-1');
      h1?.focus({ preventScroll: false });
      setAnnouncement(document.title);
    }, 50);
    return () => clearTimeout(t);
    // run once per navigation, like Angular's NavigationEnd
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);

  const focusMain = (event: MouseEvent) => {
    event.preventDefault();
    mainRef.current?.focus();
  };

  return (
    <>
      <a className="skip-link" href="#main" onClick={focusMain}>
        Skip to main content
      </a>

      <header className="site-header">
        <div className="container header-inner">
          <a className="brand" href="/" aria-label="Shieldwell Insurance home">
            <svg aria-hidden="true" focusable="false" width="28" height="28" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3Zm-1 14-3.5-3.5 1.4-1.4L11 13.2l4.1-4.1 1.4 1.4L11 16Z"
              />
            </svg>
            <span>Shieldwell</span>
          </a>
          {isAuthenticated && (
            <div className="user">
              <span className="user-name">{fullName}</span>
              <button type="button" className="btn btn--header" onClick={() => void logout()}>
                Sign out
              </button>
            </div>
          )}
        </div>
      </header>

      <main id="main" tabIndex={-1} className="container" ref={mainRef}>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container">
          <p>&copy; 2026 Shieldwell Insurance (demo application). Illustrative premiums only.</p>
        </div>
      </footer>

      <div className="visually-hidden" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </>
  );
}
