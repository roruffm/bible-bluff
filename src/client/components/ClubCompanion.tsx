import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { ClubSheep, type SheepMood } from './ClubSheep';

export type ClubCompanionState='welcome'|'choose'|'question'|'wait'|'hint'|'retry'|'success'|'puzzle'|'puzzle-help'|'puzzle-done'|'explain'|'finish'|'paint'|'paint-done';
const MOODS:Record<ClubCompanionState,SheepMood>={
  paint:'curious','paint-done':'happy',welcome:'welcome',choose:'curious',question:'curious',wait:'gentle',hint:'listening',retry:'gentle',
  success:'happy',puzzle:'listening','puzzle-help':'curious','puzzle-done':'happy',explain:'listening',finish:'happy',
};
export function ClubCompanion({state,text,speaking=false,eventKey='',hero=false,puzzlePiece=false,live=false,showFigure=true,children}:{
  state:ClubCompanionState;text:string;speaking?:boolean;eventKey?:string|number;hero?:boolean;puzzlePiece?:boolean;live?:boolean;showFigure?:boolean;children?:ComponentChildren;
}) {
  const [looking,setLooking]=useState(false);
  useEffect(()=>{
    setLooking(false);
    if(state!=='choose'&&state!=='welcome')return;
    const timer=window.setTimeout(()=>setLooking(true),2200);
    return()=>window.clearTimeout(timer);
  },[state,eventKey]);
  const mood=speaking?'listening':looking&&(state==='choose'||state==='welcome')?'curious':MOODS[state];
  return <div class={'club-companion companion-'+state+(hero?' is-hero':'')+(speaking?' is-speaking':'')+(!showFigure?' is-text-only':'')} data-companion-state={state}>
    {showFigure&&<div class="club-companion-figure" aria-hidden="true"><ClubSheep key={state+':'+eventKey} mood={mood} puzzlePiece={puzzlePiece}/></div>}
    <div class="club-companion-bubble"><span class="club-companion-name">Dein Bibelschaf</span><p class="club-companion-copy" aria-live={live?'polite':undefined}>{text}</p>{children&&<div class="club-companion-actions">{children}</div>}</div>
  </div>;
}
