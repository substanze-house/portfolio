import {ImageResponse} from 'next/og';
import {profile} from '@/lib/portfolio-profile';
export const alt='Antonio Jose De Padua Perez · Desarrollador de software con IA';
export const size={width:1200,height:630};
export const contentType='image/png';
export default function Image(){return new ImageResponse(<div style={{display:'flex',flexDirection:'column',width:'100%',height:'100%',padding:68,background:'#141416',color:'#f0f0ed',fontFamily:'sans-serif'}}><div style={{display:'flex',fontSize:24,color:'#b8c6df'}}>ANTONIO JOSE DE PADUA PEREZ</div><div style={{display:'flex',fontSize:78,lineHeight:1.08,letterSpacing:-3,marginTop:66,maxWidth:1040}}>Desarrollador de software con IA.</div><div style={{display:'flex',fontSize:27,marginTop:30,color:'#7aaaff'}}>Substanze House · Comprehensive Harness</div><div style={{display:'flex',justifyContent:'space-between',fontSize:18,marginTop:'auto',color:'#c9d2e3'}}><span>{profile.location}</span><span>substanze.ai</span></div></div>,size)}
