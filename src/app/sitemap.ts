import type {MetadataRoute} from 'next';
import {services} from '@/lib/services';
export default function sitemap():MetadataRoute.Sitemap{const base=process.env.NEXT_PUBLIC_SITE_URL||'https://substanze.ai';return ['/', '/plataforma','/deteccion-de-errores','/soluciones','/demo','/servicios','/studio','/voz-y-acentos','/como-funciona','/casos-de-uso','/contacto','/estado-del-producto',...Object.keys(services).map(s=>`/servicios/${s}`)].map(path=>({url:base+path,changeFrequency:'monthly',priority:path==='/'?1:0.7}));}
