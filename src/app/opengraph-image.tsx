import {ImageResponse} from 'next/og';
import {SubstanzeMark} from '@/components/substanze-brand';
export const alt='Substanze House · Espacios para crear con IA · Antonio Jose De Padua Perez';
export const size={width:1200,height:630};
export const contentType='image/png';
export default function Image(){return new ImageResponse(<div style={{display:'flex',flexDirection:'column',width:'100%',height:'100%',padding:64,background:'#050d17',color:'#f4f8fb',fontFamily:'sans-serif'}}><div style={{display:'flex',alignItems:'center',gap:20}}><SubstanzeMark width={104} height={80}/><span style={{fontSize:60,fontWeight:700,letterSpacing:-3}}>SubstanzeHouse</span></div><div style={{display:'flex',fontSize:88,lineHeight:1.02,letterSpacing:-4,marginTop:58}}>Espacios para crear con IA.</div><div style={{display:'flex',fontSize:25,marginTop:28}}>El proyecto de Antonio Jose De Padua Perez</div><div style={{display:'flex',justifyContent:'space-between',fontSize:20,marginTop:'auto'}}><span>substanze.ai</span><span style={{background:'#37d8f3',color:'#050d17',padding:'8px 16px'}}>En desarrollo</span></div></div>,size)}
