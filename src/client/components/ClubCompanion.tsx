import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { ClubSheep, type SheepMood } from './ClubSheep';
import { CLUB_LINES, clubGreetingLine } from '../../shared/kids-club-audio';
import '../screens/club-sheep.css';

export type ClubCompanionState='welcome'|'choose'|'question'|'wait'|'hint'|'retry'|'success'|'puzzle'|'puzzle-select'|'puzzle-fit'|'puzzle-help'|'puzzle-done'|'explain'|'finish'|'paint'|'paint-color'|'paint-done';
const MOODS:Record<ClubCompanionState,SheepMood>={
  paint:'curious','paint-color':'playful','paint-done':'happy',welcome:'welcome',choose:'curious',question:'curious',wait:'gentle',hint:'listening',retry:'gentle',
  success:'happy',puzzle:'listening','puzzle-select':'curious','puzzle-fit':'proud','puzzle-help':'listening','puzzle-done':'happy',explain:'listening',finish:'happy',
};
export function ClubCompanion({state,text,speaking=false,eventKey='',hero=false,puzzlePiece=false,live=false,showFigure=true,children}:{
  state:ClubCompanionState;text:string;speaking?:boolean;eventKey?:string|number;hero?:boolean;puzzlePiece?:boolean;live?:boolean;showFigure?:boolean;children?:ComponentChildren;
}) {
  const [greeting,setGreeting]=useState(0),[greetingText,setGreetingText]=useState('');
  const greetingTimer=useRef<ReturnType<typeof setTimeout>>();
  useEffect(()=>{
    clearTimeout(greetingTimer.current);setGreetingText('');
    return()=>clearTimeout(greetingTimer.current);
  },[state,eventKey,text,speaking]);
  const canGreet=showFigure&&(state==='welcome'||state==='choose'||state==='finish');
  function greet(){
    if(speaking)return;
    clearTimeout(greetingTimer.current);
    setGreeting(n=>n+1);setGreetingText(CLUB_LINES[clubGreetingLine(greeting)]);
    greetingTimer.current=setTimeout(()=>setGreetingText(''),4500);
  }
  const mood=greetingText?'playful':speaking?'listening':MOODS[state];
  const figure=<ClubSheep eventKey={state+':'+eventKey+':'+greeting} mood={mood} puzzlePiece={puzzlePiece}/>;
  return <div class={'club-companion companion-'+state+(hero?' is-hero':'')+(speaking?' is-speaking':'')+(!showFigure?' is-text-only':'')} data-companion-state={state}>
    {showFigure&&<div class="club-companion-figure">{canGreet?<button class="club-sheep-greeting" type="button" aria-label="Dem Schaf Hallo sagen" disabled={speaking} onClick={greet}>{figure}<span aria-hidden="true">Sag Hallo!</span></button>:<div class="club-sheep-portrait" aria-hidden="true">{figure}</div>}</div>}
    <div class="club-companion-bubble"><span class="club-companion-name">Dein Bibelschaf</span><p class="club-companion-copy" aria-live={live||canGreet?'polite':undefined}>{greetingText||text}</p>{children&&<div class="club-companion-actions">{children}</div>}</div>
  </div>;
}
