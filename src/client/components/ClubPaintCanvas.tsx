import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { PaintFills } from '../../shared/kids-club-paint';
import { paintRegions, renderPaint, type PaintRegions } from '../lib/club-paint-regions';

interface Picture { source:Uint8ClampedArray;regions:PaintRegions }
const pictures=new Map<string,Promise<Picture>>();
function loadPicture(src:string):Promise<Picture> {
  const cached=pictures.get(src);if(cached)return cached;
  const promise=new Promise<Picture>((resolve,reject)=>{
    const image=new Image();image.decoding='async';
    image.onload=()=>{
      try{
        const canvas=document.createElement('canvas');canvas.width=1100;canvas.height=700;
        const context=canvas.getContext('2d',{willReadFrequently:true});if(!context)throw new Error('Canvas unavailable');
        context.fillStyle='#fff';context.fillRect(0,0,1100,700);context.drawImage(image,0,0,1100,700);
        const source=context.getImageData(0,0,1100,700).data;
        resolve({source,regions:paintRegions(source,1100,700)});
      }catch(error){pictures.delete(src);reject(error);}
    };
    image.onerror=()=>{pictures.delete(src);reject(new Error('Picture unavailable'));};image.src=src;
  });
  pictures.set(src,promise);
  // Keep the memory footprint bounded on shared tablets.
  if(pictures.size>2)pictures.delete(pictures.keys().next().value!);
  return promise;
}
/** Book pages render saved areas sharply without adding another editable canvas. */
export function ClubPaintPreview({src,fills,preview}:{src:string;fills?:PaintFills;preview?:string}){
  const canvas=useRef<HTMLCanvasElement>(null),[ready,setReady]=useState(false);
  const colored=!!fills&&Object.keys(fills).length>0;
  useEffect(()=>{
    let active=true;setReady(false);
    if(colored)loadPicture(src).then(picture=>{
      if(!active||!canvas.current)return;
      const context=canvas.current.getContext('2d');if(!context)return;
      const data=renderPaint(picture.source,picture.regions,fills!);
      context.putImageData(new ImageData(new Uint8ClampedArray(data),1100,700),0,0);setReady(true);
    }).catch(()=>{/* The stored preview remains visible if loading fails. */});
    return()=>{active=false;};
  },[src,fills]);
  return <span class="club-book-art"><img src={colored&&preview?preview:src} alt="" width="1100" height="700"/>{colored&&<canvas ref={canvas} width="1100" height="700" aria-hidden="true" hidden={!ready}/>}</span>;
}
export function ClubPaintCanvas({src,title,fills,onColor,onCanvas,onPreview,onNotice}:{
  src:string;title:string;fills:PaintFills;onColor:(area:number)=>void;
  onCanvas:(canvas:HTMLCanvasElement|null)=>void;onPreview:(signature:string,image:string)=>void;onNotice:(message:string)=>void;
}) {
  const canvas=useRef<HTMLCanvasElement>(null),callbacks=useRef({onCanvas,onPreview,onNotice,onColor});
  callbacks.current={onCanvas,onPreview,onNotice,onColor};
  const [picture,setPicture]=useState<Picture|null>(null),[failed,setFailed]=useState(false),[retry,setRetry]=useState(0);
  const [cursor,setCursor]=useState({x:550,y:350}),[keyboard,setKeyboard]=useState(false);
  useEffect(()=>{
    let active=true;setPicture(null);setFailed(false);callbacks.current.onCanvas(null);
    loadPicture(src).then(next=>{if(active)setPicture(next);}).catch(()=>{if(active)setFailed(true);});
    return()=>{active=false;callbacks.current.onCanvas(null);};
  },[src,retry]);
  useLayoutEffect(()=>{
    if(!picture||!canvas.current)return;
    const context=canvas.current.getContext('2d');if(!context)return;
    const data=renderPaint(picture.source,picture.regions,fills);
    context.putImageData(new ImageData(new Uint8ClampedArray(data),1100,700),0,0);
    callbacks.current.onCanvas(canvas.current);
    try{
      const thumbnail=document.createElement('canvas');thumbnail.width=220;thumbnail.height=140;
      thumbnail.getContext('2d')!.drawImage(canvas.current,0,0,220,140);
      callbacks.current.onPreview(JSON.stringify(fills),thumbnail.toDataURL('image/webp',.75));
    }catch{/* Coloring and downloads remain usable if thumbnail creation is unavailable. */}
  },[picture,fills]);
  function colorAt(x:number,y:number){
    if(!picture)return;
    const area=picture.regions.labels[Math.floor(Math.max(0,Math.min(699,y)))*1100+Math.floor(Math.max(0,Math.min(1099,x)))];
    if(area)callbacks.current.onColor(area);else callbacks.current.onNotice('Tippe mitten in eine Fläche. Die schwarzen Linien bleiben stehen.');
  }
  return <div class="paint-paper">
    <canvas ref={canvas} width="1100" height="700" role="button" tabIndex={picture?0:-1}
      aria-label={'Ausmalbild: '+title} aria-describedby="paint-keyboard-help" aria-busy={!picture&&!failed}
      data-paint-ready={picture?'true':'false'}
      onClick={event=>{const box=event.currentTarget.getBoundingClientRect();setKeyboard(false);colorAt((event.clientX-box.left)*1100/box.width,(event.clientY-box.top)*700/box.height);}}
      onKeyDown={event=>{
        if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)){
          event.preventDefault();setKeyboard(true);setCursor(old=>({x:Math.max(0,Math.min(1099,old.x+(event.key==='ArrowLeft'?-35:event.key==='ArrowRight'?35:0))),y:Math.max(0,Math.min(699,old.y+(event.key==='ArrowUp'?-35:event.key==='ArrowDown'?35:0)))}));
        }else if(event.key==='Enter'||event.key===' '){event.preventDefault();setKeyboard(true);colorAt(cursor.x,cursor.y);}
      }}>
      Wähle eine Farbe und tippe auf eine Fläche im Bild.
    </canvas>
    {keyboard&&picture&&<span class="paint-cursor" style={{left:cursor.x/11+'%',top:cursor.y/7+'%'}} aria-hidden="true"/>}
    {!picture&&<div class="paint-loading" role="status">{failed?<><p>Das Bild konnte gerade nicht geladen werden.</p><button class="club-secondary" onClick={()=>setRetry(n=>n+1)}>Noch einmal laden</button></>:<p>Dein Bild kommt …</p>}</div>}
    <span id="paint-keyboard-help" class="paint-sr-only">Mit den Pfeiltasten bewegst du den Kreis. Mit Enter oder der Leertaste färbst du die Fläche.</span>
  </div>;
}
