import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

type State = { expanded: boolean; browsing: boolean };
type Navigation = State & {
  url: string; back: boolean; forward: boolean; loading: boolean; error: string; invalid?: boolean;
};
type Command = 'state' | 'expand' | 'collapse' | 'gallery' | 'browse';
declare global {
  interface Window {
    board: {
      command(action: Command | 'back' | 'forward' | 'reload'): Promise<State>;
      command(action: 'go', address: string): Promise<Navigation>;
      subscribe(state: (value: Navigation) => void, address: () => void): () => void;
    };
  }
}

function Tray() {
  const [state, setState] = useState<State>();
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
      <p className="mt-6 text-sm text-neutral-400">Cookies and site data may persist across app restarts.</p>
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

function Browser() {
  const [state, setState] = useState<Navigation>();
  const [draft, setDraft] = useState<string>();
  const [invalid, setInvalid] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const unsubscribe = window.board.subscribe(next => {
      setState(next);
      if (!next.browsing) {
        setDraft(undefined);
        setInvalid(false);
      }
    }, () => input.current?.select());
    void window.board.command('state').then(value => setState(value as Navigation));
    return unsubscribe;
  }, []);
  useEffect(() => {
    setDraft(undefined);
    setInvalid(false);
  }, [state?.url]);
  if (!state) return null;
  if (!state.browsing) return <Gallery />;

  async function go() {
    const result = await window.board.command('go', input.current?.value ?? '');
    setInvalid(!!result.invalid);
    if (!result.invalid) {
      setDraft(undefined);
      input.current?.blur();
    }
  }

  return <main className="min-h-screen bg-neutral-950 text-neutral-100">
    <form className={`flex h-14 items-center gap-1 bg-neutral-900 pr-3 ${state.expanded ? 'pl-[364px]' : 'pl-14'}`}
      onBlur={event => {
        if (event.relatedTarget !== event.currentTarget.querySelector('[type=submit]')) {
          setDraft(undefined);
          setInvalid(false);
        }
      }}
      onSubmit={event => { event.preventDefault(); void go(); }}>
      <button type="button" title="Back" disabled={!state.back} onClick={() => window.board.command('back')}>←</button>
      <button type="button" title="Forward" disabled={!state.forward} onClick={() => window.board.command('forward')}>→</button>
      <button type="button" title="Reload" disabled={!state.url} onClick={() => window.board.command('reload')}>↻</button>
      <input ref={input} aria-label="Website address" autoFocus autoComplete="off" spellCheck={false}
        className="min-w-0 grow rounded-lg bg-white/10 px-3 py-2 text-sm focus:outline-sky-300"
        value={draft ?? state.url} placeholder="Enter a website address"
        onFocus={event => event.target.select()}
        onChange={event => { setInvalid(false); setDraft(event.target.value); }}
        onKeyDown={event => { if (event.key === 'Escape') event.currentTarget.blur(); }} />
      {invalid && <span role="alert" className="text-xs text-amber-300">Invalid address</span>}
      <button type="submit" onMouseDown={event => event.preventDefault()} className="text-sm">Go</button>
      {state.loading && <span role="status" aria-label="Loading" className="absolute right-0 top-[54px] h-0.5 w-1/3 animate-pulse bg-sky-400" />}
    </form>
    {(!state.url || state.error) && <section className={`grid h-[70vh] place-content-center pr-6 text-center ${state.expanded ? 'pl-[384px]' : 'pl-[72px]'}`}>
      <h1 className="text-2xl font-medium">{state.error || (state.loading ? 'Loading…' : 'Browse')}</h1>
      <p className="mt-3 max-w-sm text-sm text-neutral-400">Enter a website above. Cookies and site data may persist across app restarts.</p>
    </section>}
  </main>;
}

createRoot(document.getElementById('root')!).render(location.search === '?tray' ? <Tray /> : <Browser />);
