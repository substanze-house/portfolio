import type {Metadata} from 'next';
import Script from 'next/script';
import {SiteFrame} from '@/components/site-frame';
import {profile} from '@/lib/portfolio-profile';
import './globals.css';
import './redesign.css';
import './public-web.css';
import './studio-demo.css';
import './commercial.css';
import './substanze.css';
import './umbral-web.css';
const origin=process.env.NEXT_PUBLIC_SITE_URL||'https://substanze.ai';
const description='Portfolio de desarrollo de software e ingeniería de IA. Arquitectura, agentes, herramientas, memoria e inferencia local en productos propios.';
export const metadata:Metadata={metadataBase:new URL(origin),title:{default:`${profile.name} · Desarrollador de software con IA`,template:`%s | ${profile.name}`},description,openGraph:{type:'website',locale:'es_ES',siteName:profile.name,title:`${profile.name} · Desarrollador de software con IA`,description},twitter:{card:'summary_large_image'},icons:{icon:'/icon.svg'}};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="es" data-type="software" data-motion="on" suppressHydrationWarning><head><link rel="stylesheet" href="/portfolio/motion/motion.css"/></head><body><Script id="portfolio-enter" strategy="beforeInteractive">{`if(location.pathname==='/'){document.documentElement.classList.add('m-enter');setTimeout(()=>document.documentElement.classList.add('m-enter-done'),700)}`}</Script><SiteFrame>{children}</SiteFrame></body></html>}
