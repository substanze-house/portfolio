export function Icon({name, size=20}: {name:string;size?:number}) {
 const p: Record<string, React.ReactNode> = {
  agent:<><rect x="4" y="6" width="16" height="15" rx="4"/><path d="M12 3v3M8 12h1m6 0h1m-8 5h8"/></>,
  arrow:<path d="M4 12h16m-6-6 6 6-6 6"/>, check:<path d="m5 12 4 4L19 6"/>,
  voice:<><path d="M3 9v6m4-10v14m5-17v20m5-17v14m4-10v6"/></>,
  chat:<path d="M21 11a8 8 0 0 1-8 8H7l-4 3V5h10a8 8 0 0 1 8 6Z"/>,
  target:<><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m12 12 9-9"/></>,
  layers:<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>,
  mic:<><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/></>,
  close:<path d="m6 6 12 12M6 18 18 6"/>, play:<path d="m8 4 12 8-12 8z"/>,
  alert:<><path d="m12 3 10 18H2zM12 9v5m0 3h.01"/></>,
  mark:<path d="M4 7h10a4 4 0 0 1 0 8H8a4 4 0 0 1 0-8m12 10H10a4 4 0 0 1 0-8h6"/>,
  shield:<><path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6z"/><path d="m8 12 3 3 5-6"/></>
 };
 return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{p[name]||p.mark}</svg>;
}
