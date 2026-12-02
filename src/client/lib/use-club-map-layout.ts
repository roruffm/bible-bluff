import { useEffect,useState } from 'preact/hooks';

export type ClubMapDevice='phone'|'tablet'|'desktop';
export interface ClubMapLayout {
  device:ClubMapDevice;orientation:'portrait'|'landscape';columns:1|2|3;pageSize:2|3|4|6;
}
/** Use the available space and primary pointer, rather than a device's user agent. */
export function clubMapViewport(width:number,height:number,touch=false):ClubMapLayout {
  const landscape=width>height,orientation=landscape?'landscape':'portrait';
  if(width<600||Math.min(width,height)<500)return {device:'phone',orientation,columns:landscape?3:1,pageSize:landscape?3:2};
  if(width>=1200&&height>=650&&!touch)return {device:'desktop',orientation,columns:3,pageSize:6};
  return {device:'tablet',orientation,columns:landscape?3:2,pageSize:landscape?(height<700?3:6):(height<900?4:6)};
}
const read=()=>typeof window==='undefined'?clubMapViewport(1024,768):clubMapViewport(window.innerWidth,window.innerHeight,window.matchMedia('(pointer: coarse)').matches);
export function useClubMapLayout(){
  const [layout,setLayout]=useState(read);
  useEffect(()=>{
    const pointer=window.matchMedia('(pointer: coarse)');
    const update=()=>{const next=read();setLayout(old=>old.device===next.device&&old.orientation===next.orientation&&old.columns===next.columns&&old.pageSize===next.pageSize?old:next);};
    window.addEventListener('resize',update);pointer.addEventListener('change',update);update();
    return()=>{window.removeEventListener('resize',update);pointer.removeEventListener('change',update);};
  },[]);
  return layout;
}
