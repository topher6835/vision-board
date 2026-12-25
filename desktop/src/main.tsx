import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

type State = { expanded: boolean; browsing: boolean };
type Command = 'state' | 'expand' | 'collapse' | 'gallery' | 'browse';
declare global {
  interface Window {
    board: { command(action: Command): Promise<State> };
  }
}

function Tray() {
  const [state, setState] = useState<State>();
  const [checked, setChecked] = useState(false);
  const command = (action: Command) => window.board.command(action).then(setState);
  useEffect(() => { void command('state'); }, []);
  if (!state) return null;
  const { expanded, browsing } = state;
  const toggle = expanded ? 'Collapse tray' : 'Expand tray';
  const mode = browsing ? 'Gallery' : 'Browse';
  return <aside className="flex min-h-screen bg-neutral-900 text-neutral-100 border-r border-white/10">
    <nav className="flex flex-col gap-3 p-1.5">
      <button title={toggle} aria-label={toggle} aria-expanded={expanded}
        onClick={() => command(expanded ? 'collapse' : 'expand')}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="3"/><path d="M10 4v16"/>
          <path d={expanded ? 'M7 10l-2 2 2 2' : 'M5 10l2 2-2 2'}/>
        </svg>
      </button>
      <button title={mode} aria-label={mode} onClick={() => command(browsing ? 'gallery' : 'browse')}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {browsing ? <path d="M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z"/>
            : <><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></>}
        </svg>
      </button>
    </nav>
    {expanded && <section className="grow p-4">
      <h1 className="text-lg font-medium">Vision Board</h1>
      <button className="mt-4 w-full bg-white/5 text-sm" onClick={() => command(browsing ? 'gallery' : 'browse')}>
        {browsing ? 'Open Gallery' : 'Return to Browse'}
      </button>
      <label className="mt-8 flex gap-3 text-sm text-neutral-300">
        <input type="checkbox" checked={checked} onChange={e => setChecked(e.target.checked)} />
        Test tray interaction
      </label>
    </section>}
  </aside>;
}

function Gallery() {
  return <main className="grid min-h-screen place-items-center bg-neutral-950 pl-[360px] lg:pl-12 pr-4 text-center text-neutral-100">
    <section className="max-w-56">
      <h1 className="text-3xl font-medium">Gallery</h1>
      <p className="mt-3 text-neutral-400">Media collection is not implemented yet.</p>
    </section>
  </main>;
}

createRoot(document.getElementById('root')!).render(location.search === '?tray' ? <Tray /> : <Gallery />);
