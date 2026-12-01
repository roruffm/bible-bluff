import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { ProfessorBluff } from './ProfessorBluff';
import type { ProfessorMotion } from '../lib/professor-motion';

export type ClubCompanionState='welcome'|'choose'|'question'|'wait'|'hint'|'retry'|'success'|'puzzle'|'puzzle-help'|'puzzle-done'|'explain'|'finish'|'paint'|'paint-done';
const MOTIONS:Record<ClubCompanionState,ProfessorMotion>={
  paint:'guide','paint-done':'applaud',welcome:'greet',choose:'greet',question:'adjust',wait:'watch',hint:'guide',retry:'encourage',
  success:'celebrate',puzzle:'listen','puzzle-help':'guide','puzzle-done':'applaud',explain:'listen',finish:'celebrate',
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
  const motion=speaking?'listen':looking&&(state==='choose'||state==='welcome')?'watch':MOTIONS[state];
  return <div class={'club-companion companion-'+state+(hero?' is-hero':'')+(speaking?' is-speaking':'')+(!showFigure?' is-text-only':'')} data-companion-state={state}>
    {showFigure&&<div class="club-companion-figure" aria-hidden="true"><ProfessorBluff key={state+':'+eventKey} mood={state==='success'||state==='puzzle-done'||state==='finish'||state==='paint-done'?'victory':'kind'} motion={motion} item={puzzlePiece?'puzzle':undefined}/></div>}
    <div class="club-companion-bubble"><span class="club-companion-name">Professor Bluff</span><p class="club-companion-copy" aria-live={live?'polite':undefined}>{text}</p>{children&&<div class="club-companion-actions">{children}</div>}</div>
  </div>;
}
