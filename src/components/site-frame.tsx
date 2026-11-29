'use client';
import {usePathname} from 'next/navigation';
import {Header,Footer} from './shell';
import {Assistant} from './assistant';
export function SiteFrame({children}:{children:React.ReactNode}){const pathname=usePathname();return pathname==='/'?<>{children}</>:<><a className="skip" href="#contenido">Saltar al contenido</a><Header/>{children}<Footer/><Assistant/></>}
