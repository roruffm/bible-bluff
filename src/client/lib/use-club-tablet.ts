import { useEffect, useState } from 'preact/hooks';

export interface ClubTabletLayout { active:boolean; columns:2|3; pageSize:number }
export function clubTabletLayout(width:number,height:number):ClubTabletLayout {
  const landscape=width>height;
  const active=width<=1600&&((width>=900&&height>=520)||(!landscape&&width>=600&&height>=780));
  return {active,columns:landscape?3:2,pageSize:active?(landscape?(height<700?3:6):(height<1000?4:6)):12};
}
export function clubPage(total:number,page:number,size:number) {
  const pages=Math.max(1,Math.ceil(total/size)),current=Math.max(0,Math.min(page,pages-1));
  return {page:current,pages,start:current*size,end:Math.min(total,(current+1)*size)};
}
/** Board framing is 2px border + 3px padding on each side, with 2px grid gaps. */
export function fitClubPuzzle(width:number,height:number,columns:number,rows:number) {
  return Math.max(0,Math.floor(Math.min(width,(height-10-2*(rows-1))*242/154+10+2*(columns-1))));
}
const read=()=>typeof window==='undefined'?clubTabletLayout(0,0):clubTabletLayout(window.innerWidth,window.innerHeight);
export function useClubTablet() {
  const [layout,setLayout]=useState(read);
  useEffect(()=>{
    const update=()=>{const next=read();setLayout(old=>old.active===next.active&&old.columns===next.columns&&old.pageSize===next.pageSize?old:next);};
    window.addEventListener('resize',update);update();
    return()=>window.removeEventListener('resize',update);
  },[]);
  return layout;
}
