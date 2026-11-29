import Link from 'next/link';
import {services} from '@/lib/services';
import {Icon} from './icon';
export function ServiceList(){return <div className="service-list">{Object.entries(services).map(([slug,s])=><article className="service-row" key={slug}><div className="service-name"><Icon name={slug==='diagnostico'?'target':slug==='creacion'?'layers':'check'} size={27}/><h3><Link href={`/servicios/${slug}`}>{s.name}</Link></h3></div><div><p className="service-need">{s.need}</p><p>{s.summary}</p><span className="service-format">{s.format}</span></div><Link className="service-link" href={`/servicios/${slug}`} aria-label={`Ver servicio de ${s.name.toLowerCase()}`}><Icon name="arrow" size={24}/></Link></article>)}</div>}
