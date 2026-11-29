import Link from 'next/link';
import {nav} from '@/lib/content';
import {Icon} from './icon';
import {AgentButton} from './agent-entry';
export function Brand(){return <Link href="/" className="brand" aria-label="Substanze.ai, inicio"><span className="brandmark"><Icon name="voice" size={24}/></span>substanze<span className="brand-dot">.ai</span></Link>}
export function Header(){return <header className="header"><div className="wrap header-inner"><Brand/><nav className="desktop-nav" aria-label="Navegación principal">{nav.slice(0,4).map(n=><Link key={n.href} href={n.href}>{n.label}</Link>)}</nav><AgentButton label="Probar nuestro agente" className="button primary header-cta"/><details className="mobile-nav"><summary>Menú</summary><nav aria-label="Navegación móvil"><a href="/">Inicio</a>{nav.map(n=><a key={n.href} href={n.href}>{n.label}</a>)}</nav></details></div></header>}
export function Footer(){return <footer><div className="wrap"><div className="footer-top"><div><Brand/><p>Conoce Substanze Studio.<br/>La app para desarrollar y mejorar tus agentes.</p></div><nav aria-label="Pie de página">{nav.map(n=><Link href={n.href} key={n.href}>{n.label}</Link>)}</nav></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Substanze.ai</span><span>Web de presentación y demo de la app.</span><Link href="/estado-del-producto">Estado del producto y privacidad</Link></div></div></footer>}

