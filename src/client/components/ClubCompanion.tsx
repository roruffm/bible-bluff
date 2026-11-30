import type { ComponentChildren } from 'preact';
import { ProfessorBluff } from './ProfessorBluff';
import type { ProfessorMotion } from '../lib/professor-motion';

export type ClubCompanionState='welcome'|'choose'|'question'|'wait'|'hint'|'retry'|'success'|'puzzle'|'puzzle-help'|'puzzle-done'|'explain'|'finish';
const MOTIONS:Record<ClubCompanionState,ProfessorMotion>={
  welcome:'greet',choose:'greet',question:'adjust',wait:'watch',hint:'guide',retry:'encourage',
  success:'celebrate',puzzle:'listen','puzzle-help':'guide','puzzle-done':'applaud',explain:'listen',finish:'celebrate',
};
export function ClubCompanion({state,text,speaking=false,eventKey='',hero=false,puzzlePiece=false,live=false,children}:{
  state:ClubCompanionState;text:string;speaking?:boolean;eventKey?:string|number;hero?:boolean;puzzlePiece?:boolean;live?:boolean;children?:ComponentChildren;
}) {
  return <div class={'club-companion companion-'+state+(hero?' is-hero':'')+(speaking?' is-speaking':'')} data-companion-state={state}>
    <div class="club-companion-figure" aria-hidden="true"><ProfessorBluff key={state+':'+eventKey} mood={state==='success'||state==='puzzle-done'||state==='finish'?'victory':'kind'} motion={speaking?'listen':MOTIONS[state]} item={puzzlePiece?'puzzle':undefined}/></div>
    <div class="club-companion-bubble"><span class="club-companion-name">Professor Bluff</span><p class="club-companion-copy" aria-live={live?'polite':undefined}>{text}</p>{children&&<div class="club-companion-actions">{children}</div>}</div>
  </div>;
}
