export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, React.ReactNode> = {
    home: <><path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/></>,
    agent: <><rect x="4" y="6" width="16" height="15" rx="4"/><path d="M12 3v3M8 12h1m6 0h1m-8 5h8M1 11v5m22-5v5"/></>,
    voice: <><path d="M3 9v6m4-10v14m5-17v20m5-17v14m4-10v6"/></>,
    folder: <path d="M3 6h7l2 3h9v11H3z"/>,
    play: <><circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/></>,
    chat: <path d="M21 11a8 8 0 0 1-8 8H7l-4 3V5h10a8 8 0 0 1 8 6Z"/>,
    plug: <><path d="m9 3 12 12m-3-9-5 5m-1-7-5 5m1-1-4 4 8 8 4-4M4 20l4-4"/></>,
    arrow: <path d="M5 12h14m-5-5 5 5-5 5"/>,
    plus: <path d="M12 5v14M5 12h14"/>,
    search: <><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    target: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="m12 12 8-9m-4 0h4v4"/></>,
    shield: <><path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6z"/><path d="m8 12 3 3 5-6"/></>,
    layers: <><path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/></>,
    chart: <><path d="M3 3v18h18M7 16v-5m5 5V6m5 10v-8"/><path d="M7 20v1m5-1v1m5-1v1"/></>,
    'check-circle': <><circle cx="12" cy="12" r="9"/><path d="m7 12 3 3 7-7"/></>,
    flask: <><path d="M9 3h6m-5 0v6L4 19c-.5 1 .1 2 1 2h14c1 0 1.5-1 1-2L14 9V3M7 14h10"/><path d="M10 17h1m3 1h1"/></>,
    sparkles: <><path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5zM20 2v4m-2-2h4"/></>,
    info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/></>,
    alert: <><path d="m12 3 10 18H2zM12 9v5m0 3h.01"/></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths.agent}</svg>;
}
export function Badge({ children, muted = false }: { children: React.ReactNode; muted?: boolean }) { return <span className={`badge ${muted ? 'muted' : ''}`}><i />{children}</span>; }
export function Empty({ text }: { text: string }) { return <div className="empty"><Icon name="chat" size={28}/><p>{text}</p></div>; }
