import type { ComponentChildren } from 'preact';
import { useEffect, useRef } from 'preact/hooks';

export type ClubMode = 'quiz'|'puzzle';
export function Icon({name}:{name:'sound'|'mute'|'book'|'home'|'help'|'play'|'check'|'close'|'star'|'search'|'menu'|'stop'|'puzzle'}) {
  const paths={puzzle:'M4 4h6q-2 5 2 5t2-5h6v6q-5-2-5 2t5 2v6h-6q2-5-2-5t-2 5H4v-6q5 2 5-2t-5-2z',sound:'M4 9h4l5-4v14l-5-4H4z M17 8q5 4 0 8 M20 5q8 7 0 14',mute:'M4 9h4l5-4v14l-5-4H4z M17 9l5 6m0-6-5 6',book:'M12 6q-5-4-10-1v15q5-3 10 0 5-3 10 0V5q-5-3-10 1z M12 6v14',home:'M3 11l9-8 9 8 M6 9v12h12V9 M10 21v-7h4v7',help:'M9 8a3 3 0 1 1 5 2q-2 1-2 4 M12 18h.01',play:'M8 4l13 8L8 20z',check:'M5 12l5 5L20 6',close:'M6 6l12 12M18 6 6 18',star:'m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',search:'M16 16l6 6 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',menu:'M4 6h16M4 12h16M4 18h16',stop:'M6 6h12v12H6z'};
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>;
}
export function Stars({count=3}:{count?:number}) {return <span class="club-stars" aria-label={count+' von 3 Sternen'}>{[0,1,2].map(i=><span key={i} class={i<count?'is-earned':''}><Icon name="star"/></span>)}</span>;}
export function ClubDialog({title,onClose,children}:{title:string;onClose:()=>void;children:ComponentChildren}) {
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{dialog.current?.showModal();return()=>dialog.current?.close();},[]);
  return <dialog class="club-dialog" ref={dialog} aria-labelledby="club-dialog-title" onCancel={onClose} onClick={e=>{if(e.target===e.currentTarget)onClose();}}><div class="club-dialog-head"><h2 id="club-dialog-title">{title}</h2><button class="club-icon" onClick={onClose} aria-label="Schließen"><Icon name="close"/></button></div>{children}</dialog>;
}


export function ClubModePicker({mode,onChange}:{mode:ClubMode;onChange:(mode:ClubMode)=>void}) {return <fieldset class="club-mode-picker"><legend>Was möchtest du spielen?</legend><button class={mode==='quiz'?'is-selected':''} aria-pressed={mode==='quiz'} onClick={()=>onChange('quiz')}><Icon name="search"/>Bibelrätsel</button><button class={mode==='puzzle'?'is-selected':''} aria-pressed={mode==='puzzle'} onClick={()=>onChange('puzzle')}><Icon name="puzzle"/>Puzzle</button></fieldset>;}

export function ClubPageControls({page,pages,start,end,total,label,onPage}:{
  page:number;pages:number;start:number;end:number;total:number;label:string;onPage:(page:number)=>void;
}) {
  if(pages<=1)return null;
  return <nav class="club-page-controls" aria-label={label+' durchblättern'}>
    <button class="club-secondary" disabled={page===0} onClick={()=>onPage(page-1)} aria-label="Vorige Seite"><span aria-hidden="true">‹</span>Zurück</button>
    <span role="status" aria-live="polite">{start+1}–{end} von {total}</span>
    <button class="club-secondary" disabled={page===pages-1} onClick={()=>onPage(page+1)} aria-label="Nächste Seite">Weiter<span aria-hidden="true">›</span></button>
  </nav>;
}
