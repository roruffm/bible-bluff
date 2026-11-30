import type { ComponentChildren, JSX } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { CLUB_STATIONS, type ClubPicture as Motif } from '../../shared/kids-club';
import { PUZZLE_LEVELS, completedPuzzles, freshPuzzleGame, puzzleBoard, puzzleCount, puzzleKey, readPuzzleGame, updatePuzzle, type PuzzleLevel } from '../../shared/kids-club-puzzle';
import { CLUB_STORAGE } from '../../shared/kids-club-storage';
import { ClubPicture } from '../components/ClubPicture';
import { ClubDialog, Icon } from '../components/KidsClubUi';
import { ProfessorBluff } from '../components/ProfessorBluff';
import './kids-club-puzzle.css';

const SAVE=CLUB_STORAGE.puzzle;
const INSTRUCTIONS='Tippe ein Puzzleteil an. Tippe dann auf seinen Platz im Bild. Du kannst es auch dorthin ziehen. Mit Bild ansehen siehst du die Vorlage. Mit Hilf mir setze ich ein Teil für dich ein.';
function PieceArt({motif,level,piece}:{motif:Motif;level:PuzzleLevel;piece:number}){
  const {columns,rows}=PUZZLE_LEVELS[level],x=piece%columns,y=Math.floor(piece/columns);
  return <span class="puzzle-crop" style={{aspectRatio:String(242*rows/(154*columns))}}><span class="puzzle-crop-image" style={{width:columns*100+'%',height:rows*100+'%',left:-x*100+'%',top:-y*100+'%'}}><ClubPicture motif={motif}/></span></span>;
}
function slotLabel(piece:number,level:PuzzleLevel){
  const {columns,rows}=PUZZLE_LEVELS[level];
  const horizontal=columns===2?['links','rechts']:columns===3?['links','in der Mitte','rechts']:['ganz links','links in der Mitte','rechts in der Mitte','ganz rechts'];
  const vertical=rows===2?['oben','unten']:['oben','in der Mitte','unten'];
  return vertical[Math.floor(piece/columns)]+' '+horizontal[piece%columns];
}

export function KidsClubPuzzle({modePicker,say,stopVoice,speaking,canSpeak}:{modePicker:ComponentChildren;say:(text:string,force?:boolean)=>void;stopVoice:()=>void;speaking:boolean;canSpeak:boolean}){
  const [game,setGame]=useState(()=>{try{return readPuzzleGame(localStorage.getItem(SAVE))||freshPuzzleGame();}catch{return freshPuzzleGame();}});
  const [view,setView]=useState<'gallery'|'play'>(game.story===null?'gallery':'play');
  const [choice,setChoice]=useState<PuzzleLevel>(game.level),[selected,setSelected]=useState<number|null>(null);
  const [preview,setPreview]=useState(false),[feedback,setFeedback]=useState(''),[storageError,setStorageError]=useState(false);
  const [drag,setDrag]=useState<{piece:number;x:number;y:number;width:number}|null>(null);
  const dragRef=useRef<{piece:number;pointer:number;x:number;y:number;moving:boolean;width:number}|null>(null);
  const suppressClick=useRef({piece:-1,until:0}),heading=useRef<HTMLHeadingElement>(null),started=useRef(false);
  const board=puzzleBoard(game),count=puzzleCount(game.level),shape=PUZZLE_LEVELS[game.level];
  const solved=!!board&&board.placed.length===count;
  const station=CLUB_STATIONS[game.story??0];
  const motif=station.id==='jona'?'prayer':station.picture;
  const collected=completedPuzzles(game,choice);
  useLayoutEffect(()=>{try{localStorage.setItem(SAVE,JSON.stringify(game));setStorageError(false);}catch{setStorageError(true);}},[game]);
  useEffect(()=>{
    heading.current?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});
    if(!started.current||view!=='play')return;
    if(solved)say('Dein Puzzle ist fertig! '+station.discover.explanation+' '+station.discover.insight);
    else say(INSTRUCTIONS);
  },[view,game.story,game.level,solved]);
  useEffect(()=>()=>stopVoice(),[]);
  function start(story:number,level:PuzzleLevel){stopVoice();started.current=true;setGame(g=>updatePuzzle(g,{type:'start',story,level}));setView('play');setChoice(level);setSelected(null);setFeedback('');}
  function gallery(){stopVoice();setView('gallery');setSelected(null);setFeedback('');setDrag(null);dragRef.current=null;}
  function select(piece:number){if(board?.placed.includes(piece))return;setSelected(piece);setFeedback('');}
  function place(piece:number,slot:number){
    if(!board||board.placed.includes(piece))return;
    if(piece!==slot){setFeedback('Noch nicht ganz. Probiere einen anderen Platz.');say('Probiere einen anderen Platz.');return;}
    started.current=true;setGame(g=>updatePuzzle(g,{type:'place',piece,slot}));setSelected(null);setFeedback('Das passt!');
    if(board.placed.length+1<count)say('Das passt!');
  }
  function help(){started.current=true;setGame(g=>updatePuzzle(g,{type:'help',piece:selected??undefined}));setSelected(null);setFeedback('Ich habe ein Teil für dich eingesetzt.');if(board&&board.placed.length+1<count)say('Ich habe ein Teil für dich eingesetzt.');}
  function pointerDown(e:JSX.TargetedPointerEvent<HTMLButtonElement>,piece:number){
    if(e.button!==0||!e.isPrimary)return;
    const width=e.currentTarget.getBoundingClientRect().width;select(piece);e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current={piece,pointer:e.pointerId,x:e.clientX,y:e.clientY,moving:false,width};
  }
  function pointerMove(e:JSX.TargetedPointerEvent<HTMLButtonElement>){
    const d=dragRef.current;if(!d||d.pointer!==e.pointerId)return;
    if(!d.moving&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<8)return;
    d.moving=true;e.preventDefault();setDrag({piece:d.piece,x:e.clientX,y:e.clientY,width:d.width});
  }
  function pointerUp(e:JSX.TargetedPointerEvent<HTMLButtonElement>){
    const d=dragRef.current;if(!d||d.pointer!==e.pointerId)return;
    if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);
    dragRef.current=null;setDrag(null);if(!d.moving)return;
    suppressClick.current={piece:d.piece,until:performance.now()+500};
    const slot=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>('[data-puzzle-slot]');
    if(slot&&!slot.hasAttribute('disabled'))place(d.piece,Number(slot.dataset.puzzleSlot));
  }
  const nextStory=Array.from({length:CLUB_STATIONS.length},(_,i)=>((game.story??0)+i+1)%CLUB_STATIONS.length).find(i=>!game.boards[puzzleKey(game.level,i)]?.completed);
  const notice=storageError&&<p class="club-notice" role="status">Dein Puzzle kann gerade nicht gespeichert werden. Lass die Seite geöffnet.</p>;

  if(view==='gallery'||!board)return <main class="club-main puzzle-gallery">
    {modePicker}<h1 ref={heading} tabIndex={-1}>Welches Bild puzzelst du?</h1><p>Wähle ein Bild. Du kannst jederzeit Hilfe holen.</p>
    <fieldset class="puzzle-levels"><legend>Wie viele Teile möchtest du?</legend>{(Object.keys(PUZZLE_LEVELS) as PuzzleLevel[]).map(level=><button key={level} class={choice===level?'is-selected':''} aria-pressed={choice===level} onClick={()=>setChoice(level)}><b>{puzzleCount(level)} Teile</b><span>{PUZZLE_LEVELS[level].label}</span></button>)}</fieldset>
    {board&&board.placed.length<count&&<button class="club-primary puzzle-resume" onClick={()=>start(game.story!,game.level)}><Icon name="play"/>Weiterpuzzeln <span>{station.title} · {count} Teile</span></button>}
    <p class="puzzle-collection"><Icon name="check"/>{collected} von {CLUB_STATIONS.length} Bildern geschafft</p>
    <div class="puzzle-picture-grid">{CLUB_STATIONS.map((s,i)=>{const saved=game.boards[puzzleKey(choice,i)];return <button key={s.id} class={'puzzle-picture'+(saved?.completed?' is-complete':'')} onClick={()=>start(i,choice)}><ClubPicture motif={s.id==='jona'?'prayer':s.picture}/><b>{s.title}</b>{saved?.completed?<span class="puzzle-picture-state"><Icon name="check"/>Geschafft</span>:saved?.placed.length?<span class="puzzle-picture-state">{saved.placed.length} / {puzzleCount(choice)} Teile</span>:null}</button>;})}</div>{notice}
  </main>;

  return <main class="club-main puzzle-main">
    <div class="puzzle-toolbar"><button class="club-secondary" onClick={gallery}><Icon name="book"/>Bilder</button><span>{count} Teile · {PUZZLE_LEVELS[game.level].label}</span><button class="club-secondary" disabled={!canSpeak} onClick={()=>{if(speaking)stopVoice();else say(solved?station.discover.explanation:INSTRUCTIONS,true);}} aria-label={speaking?'Vorlesen stoppen':'Puzzle erklären'}><Icon name={speaking?'stop':'sound'}/></button></div>
    {solved?<section class="puzzle-success" aria-label="Puzzle geschafft"><div class="puzzle-celebration" aria-hidden="true">✦ ★ ✦</div><h1 ref={heading} tabIndex={-1}>Dein Bild ist fertig!</h1><div class="puzzle-finished-image"><ClubPicture motif={motif}/></div><h2>{station.title}</h2><p>{station.discover.explanation}</p><button class="club-primary" onClick={()=>nextStory===undefined?gallery():start(nextStory,game.level)}>{nextStory===undefined?'Alle Bilder ansehen':'Nächstes Puzzle'}</button><details class="club-more"><summary><ProfessorBluff mood="kind" motion="guide"/><span>Professor erzählt mehr</span></summary><p>{station.discover.insight}</p><p class="club-reference">In der Bibel: {station.discover.reference}</p></details><div class="puzzle-success-actions"><button class="club-secondary" onClick={gallery}><Icon name="book"/>Bild wählen</button><button class="club-secondary" onClick={()=>start(game.story!,game.level)}><Icon name="puzzle"/>Nochmal puzzeln</button></div></section>:<section aria-label="Dein Bilderpuzzle">
      <h1 ref={heading} tabIndex={-1}>{station.title}</h1>
      <div class="puzzle-progress"><span>{board.placed.length} von {count} Teilen</span><div role="progressbar" aria-label="Eingesetzte Puzzleteile" aria-valuenow={board.placed.length} aria-valuemin={0} aria-valuemax={count}><span style={{width:board.placed.length/count*100+'%'}}/></div></div>
      <p class="puzzle-instruction" aria-live="polite">{selected===null?'Tippe ein Puzzleteil an.':'Tippe auf seinen Platz im Bild.'}</p>
      <div class="puzzle-workspace"><div class={'puzzle-board'+(selected!==null?' has-selection':'')} style={{gridTemplateColumns:'repeat('+shape.columns+', minmax(0, 1fr))'}} aria-label="Hier entsteht dein Bild">{Array.from({length:count},(_,slot)=>{const placed=board.placed.includes(slot);return <button key={slot} class={'puzzle-slot'+(placed?' is-placed':'')} data-puzzle-slot={slot} style={{aspectRatio:String(242*shape.rows/(154*shape.columns))}} disabled={placed} aria-label={(placed?'Eingesetzt: ':'Platz ')+slotLabel(slot,game.level)} onClick={()=>{if(selected===null){setFeedback('Wähle zuerst ein Teil aus.');say('Wähle zuerst ein Teil aus.');}else place(selected,slot);}}>{placed?<PieceArt motif={motif} level={game.level} piece={slot}/>:<span class="puzzle-slot-mark" aria-hidden="true">+</span>}</button>;})}</div>
      <div class={'puzzle-tray puzzle-tray-'+game.level} aria-label="Deine Puzzleteile">{board.order.map(piece=>board.placed.includes(piece)?<div key={piece} class="puzzle-piece-done" aria-hidden="true"><Icon name="check"/></div>:<button key={piece} class={'puzzle-piece'+(selected===piece?' is-selected':'')} aria-label={'Teil '+(piece+1)} aria-pressed={selected===piece} data-piece={piece} onPointerDown={e=>pointerDown(e,piece)} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={()=>{dragRef.current=null;setDrag(null);}} onClick={e=>{if(suppressClick.current.piece===piece&&performance.now()<suppressClick.current.until)return;select(piece);if(e.detail===0){const target=document.querySelector<HTMLButtonElement>('.puzzle-slot:not(:disabled)');target?.focus();}}}><PieceArt motif={motif} level={game.level} piece={piece}/>{selected===piece&&<span class="puzzle-selected-mark" aria-hidden="true"><Icon name="check"/></span>}</button>)}</div></div>
      <p class="puzzle-feedback" role="status">{feedback||'Du hast Zeit. Probiere es aus!'}</p><div class="puzzle-tools"><button class="club-secondary" onClick={()=>{stopVoice();setPreview(true);}}><Icon name="search"/>Bild ansehen</button><button class="club-secondary club-hint-button" onClick={help}><Icon name="help"/>Hilf mir!</button></div>
    </section>}
    {preview&&<ClubDialog title="So sieht dein Bild aus" onClose={()=>setPreview(false)}><div class="puzzle-preview-image"><ClubPicture motif={motif}/></div><button class="club-primary" onClick={()=>setPreview(false)}>Weiterpuzzeln</button></ClubDialog>}
    {drag&&<div class="puzzle-drag-ghost" style={{left:drag.x+'px',top:drag.y+'px',width:drag.width+'px'}} aria-hidden="true"><PieceArt motif={motif} level={game.level} piece={drag.piece}/></div>}{notice}
  </main>;
}
