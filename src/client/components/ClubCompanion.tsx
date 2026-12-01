import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { ClubSheep, type SheepMood } from './ClubSheep';
import { ClubWoolProp, WOOL_NAMES, nextWoolItem, type WoolItem } from './ClubWoolProp';
import { CLUB_LINES, clubGreetingLine, type ClubLine } from '../../shared/kids-club-audio';
import '../screens/club-sheep.css';

export type ClubCompanionState='welcome'|'choose'|'question'|'wait'|'hint'|'retry'|'success'|'puzzle'|'puzzle-select'|'puzzle-fit'|'puzzle-help'|'puzzle-done'|'explain'|'finish'|'paint'|'paint-color'|'paint-done';
const MOODS:Record<ClubCompanionState,SheepMood>={
  paint:'curious','paint-color':'playful','paint-done':'happy',welcome:'welcome',choose:'curious',question:'curious',wait:'gentle',hint:'listening',retry:'gentle',
  success:'happy',puzzle:'sniff','puzzle-select':'sniff','puzzle-fit':'proud','puzzle-help':'listening','puzzle-done':'happy',explain:'cozy',finish:'happy',
};
const WOOL_LINES:Record<WoolItem,{search:ClubLine;found:ClubLine}>={
  puzzle:{search:'woolPuzzleSearch',found:'woolPuzzleFound'},leaf:{search:'woolLeafSearch',found:'woolLeafFound'},brush:{search:'woolBrushSearch',found:'woolBrushFound'},
};
export function ClubCompanion({state,text,speaking=false,eventKey='',hero=false,puzzlePiece=false,live=false,showFigure=true,woolItem='puzzle',onSay,children}:{
  state:ClubCompanionState;text:string;speaking?:boolean;eventKey?:string|number;hero?:boolean;puzzlePiece?:boolean;live?:boolean;showFigure?:boolean;woolItem?:WoolItem;onSay?:(line:ClubLine)=>void;children?:ComponentChildren;
}) {
  const [greeting,setGreeting]=useState(0),[line,setLine]=useState<ClubLine|null>(null),[item,setItem]=useState(woolItem),[found,setFound]=useState(false),[event,setEvent]=useState(0);
  const sceneTimer=useRef<ReturnType<typeof setTimeout>>(),expired=useRef(false),speakingNow=useRef(speaking),hello=useRef<HTMLButtonElement>(null);
  speakingNow.current=speaking;
  useEffect(()=>{
    clearTimeout(sceneTimer.current);expired.current=false;setLine(null);setGreeting(0);setItem(woolItem);setFound(false);setEvent(0);
    return()=>clearTimeout(sceneTimer.current);
  },[state,eventKey,text,woolItem]);
  useEffect(()=>{if(!speaking&&expired.current)setLine(null);},[speaking]);
  const canGreet=showFigure&&(state==='welcome'||state==='choose'||state==='finish');
  const canSearch=canGreet&&hero;
  function sayLocal(next:ClubLine){
    clearTimeout(sceneTimer.current);expired.current=false;setLine(next);setEvent(n=>n+1);onSay?.(next);
    sceneTimer.current=setTimeout(()=>{expired.current=true;if(!speakingNow.current)setLine(null);},6500);
  }
  function greet(){
    if(speaking)return;
    if(canSearch&&found){const next=nextWoolItem(item);setItem(next);setFound(false);sayLocal(WOOL_LINES[next].search);}
    else if(canSearch&&greeting%3===1)sayLocal(WOOL_LINES[item].search);
    else sayLocal(clubGreetingLine(greeting));
    setGreeting(n=>n+1);
  }
  function find(){if(speaking||found)return;hello.current?.focus({preventScroll:true});setFound(true);sayLocal(WOOL_LINES[item].found);}
  const mood=line?(found?'happy':'playful'):speaking?'cozy':MOODS[state];
  const lead=state==='success'?CLUB_LINES.correct:state==='puzzle-done'?CLUB_LINES.puzzleDone:'';
  const copy=line?CLUB_LINES[line]:lead&&text!==lead?lead+' '+text:text;
  return <div class={'club-companion companion-'+state+(hero?' is-hero':'')+(speaking?' is-speaking':'')+(!showFigure?' is-text-only':'')} data-companion-state={state} data-wool-item={canSearch?item:undefined} data-wool-found={canSearch?String(found):undefined}>
    {showFigure&&<div class="club-companion-figure">
      <div class="club-sheep-portrait" aria-hidden="true"><ClubSheep eventKey={state+':'+eventKey+':'+event} mood={mood} puzzlePiece={puzzlePiece||state==='puzzle-select'}/></div>
      {canGreet&&<button ref={hello} class="club-sheep-greeting" type="button" aria-label="Salomäh Hallo sagen" disabled={speaking} onClick={greet}><span aria-hidden="true">Sag Hallo!</span></button>}
      {canSearch&&(found?<span class="club-wool-item is-found" key={'found-'+item} aria-hidden="true"><ClubWoolProp item={item}/></span>:<button class="club-wool-item" type="button" aria-label={'Salomähs '+WOOL_NAMES[item]+' in der Wolle finden'} disabled={speaking} onClick={find}><ClubWoolProp item={item} tuft/></button>)}
    </div>}
    <div class="club-companion-bubble"><span class="club-companion-name">Salomäh</span><p class="club-companion-copy" aria-live={live||canGreet?'polite':undefined}>{copy}</p>{children&&<div class="club-companion-actions">{children}</div>}</div>
  </div>;
}
