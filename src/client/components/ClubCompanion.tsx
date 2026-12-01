import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { ClubSheep, type SheepGesture, type SheepMood } from './ClubSheep';
import { CLUB_LINES, clubGreetingLine, type ClubLine } from '../../shared/kids-club-audio';
import '../screens/club-sheep.css';

export type ClubCompanionState='welcome'|'choose'|'question'|'wait'|'hint'|'retry'|'success'|'puzzle'|'puzzle-select'|'puzzle-fit'|'puzzle-help'|'puzzle-done'|'explain'|'finish'|'paint'|'paint-color'|'paint-done';
const MOODS:Record<ClubCompanionState,SheepMood>={
  paint:'curious','paint-color':'playful','paint-done':'happy',welcome:'welcome',choose:'curious',question:'curious',wait:'gentle',hint:'listening',retry:'gentle',
  success:'happy',puzzle:'sniff','puzzle-select':'sniff','puzzle-fit':'proud','puzzle-help':'listening','puzzle-done':'happy',explain:'cozy',finish:'happy',
};
const GESTURES:Record<ClubCompanionState,SheepGesture>={
  welcome:'hello',choose:'peek',question:'think',wait:'think',hint:'listen',retry:'encourage',
  success:'celebrate',puzzle:'sniff','puzzle-select':'sniff','puzzle-fit':'nod','puzzle-help':'listen',
  'puzzle-done':'dance',explain:'rest',finish:'dance',paint:'paint','paint-color':'paint','paint-done':'dance',
};
const GREETING_GESTURES:Partial<Record<ClubLine,SheepGesture>>={greetHello:'wave',greetWool:'giggle',greetCurious:'peek'};
export function ClubCompanion({state,text,speaking=false,eventKey='',hero=false,puzzlePiece=false,live=false,showFigure=true,onSay,children}:{
  state:ClubCompanionState;text:string;speaking?:boolean;eventKey?:string|number;hero?:boolean;puzzlePiece?:boolean;live?:boolean;showFigure?:boolean;onSay?:(line:ClubLine)=>void;children?:ComponentChildren;
}) {
  const [greeting,setGreeting]=useState(0),[line,setLine]=useState<ClubLine|null>(null),[event,setEvent]=useState(0);
  const sceneTimer=useRef<ReturnType<typeof setTimeout>>(),expired=useRef(false),speakingNow=useRef(speaking);
  speakingNow.current=speaking;
  useEffect(()=>{
    clearTimeout(sceneTimer.current);expired.current=false;setLine(null);setGreeting(0);setEvent(0);
    return()=>clearTimeout(sceneTimer.current);
  },[state,eventKey,text]);
  useEffect(()=>{if(!speaking&&expired.current)setLine(null);},[speaking]);
  const canGreet=showFigure&&(state==='welcome'||state==='choose'||state==='finish');
  function sayLocal(next:ClubLine){
    clearTimeout(sceneTimer.current);expired.current=false;setLine(next);setEvent(n=>n+1);onSay?.(next);
    sceneTimer.current=setTimeout(()=>{expired.current=true;if(!speakingNow.current)setLine(null);},6500);
  }
  function greet(){
    if(speaking)return;
    sayLocal(clubGreetingLine(greeting));
    setGreeting(n=>n+1);
  }
  const greeted=!line&&canGreet&&event>0;
  const mood=line?'playful':speaking?'cozy':greeted?'gentle':MOODS[state];
  const gesture=line?GREETING_GESTURES[line]??'peek':speaking||greeted?'rest':GESTURES[state];
  const lead=state==='success'?CLUB_LINES.correct:state==='puzzle-done'?CLUB_LINES.puzzleDone:'';
  const copy=line?CLUB_LINES[line]:lead&&text!==lead?lead+' '+text:text;
  return <div class={'club-companion companion-'+state+(hero?' is-hero':'')+(speaking?' is-speaking':'')+(!showFigure?' is-text-only':'')} data-companion-state={state}>
    {showFigure&&<div class="club-companion-figure">
      <div class="club-sheep-portrait" aria-hidden="true"><ClubSheep eventKey={state+':'+eventKey+':'+event} mood={mood} gesture={gesture} puzzlePiece={puzzlePiece||state==='puzzle-select'}/></div>
      {canGreet&&<button class="club-sheep-greeting" type="button" aria-label="Salomäh Hallo sagen" disabled={speaking} onClick={greet}><span aria-hidden="true">Sag Hallo!</span></button>}
    </div>}
    <div class="club-companion-bubble"><span class="club-companion-name">Salomäh</span><p class="club-companion-copy" aria-live={live||canGreet?'polite':undefined}>{copy}</p>{children&&<div class="club-companion-actions">{children}</div>}</div>
  </div>;
}
