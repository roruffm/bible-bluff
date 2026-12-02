import type { ComponentChildren, JSX } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { CLUB_STATIONS } from '../../shared/kids-club';
import { PUZZLE_LEVELS, completedPuzzles, freshPuzzleGame, puzzleBoard, puzzleCount, puzzleKey, readPuzzleGame, updatePuzzle, type PuzzleLevel } from '../../shared/kids-club-puzzle';
import { CLUB_STORAGE } from '../../shared/kids-club-storage';
import { ClubPuzzlePicture, PUZZLE_PICTURES } from '../components/ClubPuzzlePicture';
import { ClubDialog, ClubPageControls, Icon } from '../components/KidsClubUi';
import { ClubCompanion, type ClubCompanionState } from '../components/ClubCompanion';
import { CLUB_LINES, clubLineAudio, clubQuizAudio } from '../../shared/kids-club-audio';
import './kids-club-puzzle.css';
import { clubPage, fitClubPuzzle, type ClubTabletLayout } from '../lib/use-club-tablet';
import { useClubMapLayout } from '../lib/use-club-map-layout';
import { CLUB_MAP_PLACES } from '../../shared/kids-club-map';

const SAVE=CLUB_STORAGE.puzzle;
function PieceArt({storyId,level,piece}:{storyId:string;level:PuzzleLevel;piece:number}){
  const {columns,rows}=PUZZLE_LEVELS[level],x=piece%columns,y=Math.floor(piece/columns);
  return <span class="puzzle-crop" style={{aspectRatio:String(242*rows/(154*columns))}}><span class="puzzle-crop-image" style={{width:columns*100+'%',height:rows*100+'%',left:-x*100+'%',top:-y*100+'%'}}><ClubPuzzlePicture storyId={storyId}/></span></span>;
}
function slotLabel(piece:number,level:PuzzleLevel){
  const {columns,rows}=PUZZLE_LEVELS[level];
  const horizontal=columns===2?['links','rechts']:columns===3?['links','in der Mitte','rechts']:['ganz links','links in der Mitte','rechts in der Mitte','ganz rechts'];
  const vertical=rows===2?['oben','unten']:['oben','in der Mitte','unten'];
  return vertical[Math.floor(piece/columns)]+' '+horizontal[piece%columns];
}

export function KidsClubPuzzle({autoStart,galleryRequest,modePicker,playAudio,hasAudio,stopVoice,speaking,audioCue,tablet}:{autoStart:boolean;galleryRequest:number;modePicker:ComponentChildren;playAudio:(ids:readonly string[],force?:boolean)=>void;hasAudio:(ids:readonly string[])=>boolean;stopVoice:()=>void;speaking:boolean;audioCue:string|null;tablet:ClubTabletLayout}){
  const [game,setGame]=useState(()=>{try{return readPuzzleGame(localStorage.getItem(SAVE))||freshPuzzleGame();}catch{return freshPuzzleGame();}});
  const [view,setView]=useState<'gallery'|'play'>(game.story===null?'gallery':'play');
  const layout=useClubMapLayout(),shelfColumns=layout.device==='phone'?(layout.orientation==='landscape'?3:2):layout.columns;
  const shelfPageSize=layout.device!=='phone'&&layout.orientation==='portrait'?(layout.pageSize===4?2:4):layout.pageSize;
  const [galleryOffset,setGalleryOffset]=useState(game.story??0);
  const range=clubPage(CLUB_STATIONS.length,Math.floor(galleryOffset/shelfPageSize),shelfPageSize);
  const [opening,setOpening]=useState<number|null>(null),boxTimer=useRef<ReturnType<typeof setTimeout>>(),boxPending=useRef(false);
  const boardSpace=useRef<HTMLDivElement>(null),tray=useRef<HTMLDivElement>(null),traySpace=useRef<HTMLDivElement>(null);
  const [fit,setFit]=useState({board:0,piece:0});
  const [more,setMore]=useState(false);
  const [choice,setChoice]=useState<PuzzleLevel>(game.level),[selected,setSelected]=useState<number|null>(null);
  const [preview,setPreview]=useState(false),[feedback,setFeedback]=useState(''),[storageError,setStorageError]=useState(false);
  const [reaction,setReaction]=useState<{state:ClubCompanionState;event:number}>({state:'puzzle',event:0});
  function react(state:ClubCompanionState){setReaction(r=>({state,event:r.event+1}));}
  const [drag,setDrag]=useState<{piece:number;x:number;y:number;width:number}|null>(null);
  const dragRef=useRef<{piece:number;pointer:number;x:number;y:number;moving:boolean;width:number}|null>(null);
  const suppressClick=useRef({piece:-1,until:0}),heading=useRef<HTMLHeadingElement>(null),started=useRef(autoStart);
  const board=puzzleBoard(game),count=puzzleCount(game.level),shape=PUZZLE_LEVELS[game.level];
  const solved=!!board&&board.placed.length===count;
  const station=CLUB_STATIONS[game.story??0];
  const collected=completedPuzzles(game,choice);
  const instructionCue=clubLineAudio(hasAudio([clubLineAudio('puzzleInstructions')])?'puzzleInstructions':'puzzleIntro');
  const replayCue=solved?(hasAudio([clubQuizAudio(station.id,'discover','explanation')])?clubQuizAudio(station.id,'discover','explanation'):clubLineAudio('puzzleDone')):instructionCue;
  useLayoutEffect(()=>{try{localStorage.setItem(SAVE,JSON.stringify(game));setStorageError(false);}catch{setStorageError(true);}},[game]);
  useEffect(()=>{
    heading.current?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});
    if(!started.current)return;
    if(view==='gallery'){playAudio([clubLineAudio('puzzleChoose')]);return;}
    if(solved)playAudio([clubLineAudio('puzzleDone'),clubQuizAudio(station.id,'discover','explanation')]);
    else playAudio([instructionCue]);
  },[view,game.story,game.level,solved]);
  useLayoutEffect(()=>{
    if(!tablet.active||view!=='play'||solved||!boardSpace.current||!tray.current||!traySpace.current)return;
    const measure=()=>{
      const space=boardSpace.current,cell=tray.current?.firstElementChild as HTMLElement|null;
      if(!space||!cell)return;
      const rect=space.getBoundingClientRect(),ratio=242*shape.rows/(154*shape.columns);
      const trayBox=traySpace.current!.getBoundingClientRect(),css=getComputedStyle(tray.current!);
      const columns=css.gridTemplateColumns.split(' ').length,rows=Math.ceil(count/columns);
      const cellWidth=(trayBox.width-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight)-4-(columns-1)*parseFloat(css.columnGap))/columns;
      const cellHeight=(trayBox.height-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom)-4-(rows-1)*parseFloat(css.rowGap))/rows;
      const next={board:fitClubPuzzle(rect.width,rect.height,shape.columns,shape.rows),piece:Math.max(0,Math.floor(Math.min(cellWidth,cellHeight*ratio)))};
      setFit(old=>old.board===next.board&&old.piece===next.piece?old:next);
    };
    measure();const observer=new ResizeObserver(measure);observer.observe(boardSpace.current);observer.observe(traySpace.current);
    return()=>observer.disconnect();
  },[tablet.active,tablet.columns,game.level,game.story,view,solved]);
  useEffect(()=>()=>{stopVoice();clearTimeout(boxTimer.current);},[]);
  useEffect(()=>{clearTimeout(boxTimer.current);boxPending.current=false;setOpening(null);},[range.start,choice,view]);
  useLayoutEffect(()=>{if(galleryRequest)gallery();},[galleryRequest]);
  function start(story:number,level:PuzzleLevel){setGalleryOffset(story);stopVoice();started.current=true;setGame(g=>updatePuzzle(g,{type:'start',story,level}));setView('play');setChoice(level);setSelected(null);setFeedback('');react('puzzle');}
  function openBox(story:number){
    if(boxPending.current)return;
    stopVoice();
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){start(story,choice);return;}
    boxPending.current=true;setOpening(story);
    boxTimer.current=setTimeout(()=>{boxPending.current=false;start(story,choice);},380);
  }
  function gallery(){stopVoice();setView('gallery');setSelected(null);setFeedback('');setDrag(null);dragRef.current=null;}
  function select(piece:number){if(board?.placed.includes(piece))return;setSelected(piece);setFeedback('');react('puzzle-select');}
  function place(piece:number,slot:number){
    if(!board||board.placed.includes(piece))return;
    if(piece!==slot){setFeedback(CLUB_LINES.puzzleRetry);react('retry');playAudio([clubLineAudio('puzzleRetry')]);return;}
    started.current=true;setGame(g=>updatePuzzle(g,{type:'place',piece,slot}));setSelected(null);setFeedback(CLUB_LINES.puzzleFit);react('puzzle-fit');
    if(board.placed.length+1<count)playAudio([clubLineAudio('puzzleFit')]);
  }
  function help(){started.current=true;setGame(g=>updatePuzzle(g,{type:'help',piece:selected??undefined}));setSelected(null);setFeedback(CLUB_LINES.puzzleHelp);react('puzzle-help');if(board&&board.placed.length+1<count)playAudio([clubLineAudio('puzzleHelp')]);}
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

  if(view==='gallery'||!board)return <main class="club-main puzzle-gallery club-workshop-gallery" data-workshop-device={layout.device} data-workshop-orientation={layout.orientation}>
    <header class="club-workshop-heading"><div><h1 ref={heading} tabIndex={-1}>Salomähs Puzzleschrank</h1><p>Welche Geschichte puzzelst du?</p></div>{modePicker}</header>
    <div class="club-workshop-stage"><aside class="club-workshop-companion"><ClubCompanion onSay={line=>playAudio([clubLineAudio(line)])} state="choose" text={CLUB_LINES.puzzleChoose} speaking={speaking} hero>{hasAudio([clubLineAudio('puzzleChoose')])&&<button class="club-secondary" onClick={()=>{if(speaking)stopVoice();else playAudio([clubLineAudio('puzzleChoose')],true);}}><Icon name={speaking?'stop':'sound'}/>{speaking?'Stopp':'Anhören'}</button>}</ClubCompanion><p class="club-workshop-instruction">Tippe auf eine Schachtel!</p></aside>
    <section class="club-cabinet-area" aria-label="Dein Puzzleschrank"><div class="club-gallery-options club-workshop-options">
    <fieldset class="puzzle-levels"><legend>Wie viele Teile möchtest du?</legend>{(Object.keys(PUZZLE_LEVELS) as PuzzleLevel[]).map(level=><button key={level} class={choice===level?'is-selected':''} aria-label={puzzleCount(level)+' Teile '+PUZZLE_LEVELS[level].label} aria-pressed={choice===level} onClick={()=>setChoice(level)}><b>{puzzleCount(level)} Teile</b><span>{PUZZLE_LEVELS[level].label}</span></button>)}</fieldset>
    {board&&board.placed.length<count&&<button class="club-primary puzzle-resume" onClick={()=>start(game.story!,game.level)}><Icon name="play"/>Weiterpuzzeln <span>{station.title} · {count} Teile</span></button>}
    <p class="puzzle-collection"><Icon name="check"/>{collected} von {CLUB_STATIONS.length} Bildern geschafft</p></div>
    <div class="club-cabinet" style={{'--shelf-columns':shelfColumns,'--shelf-rows':Math.ceil((range.end-range.start)/shelfColumns)}}><div class="club-cabinet-crown" aria-hidden="true"><Icon name="puzzle"/></div>
      <div class="puzzle-picture-grid club-cabinet-shelves">{CLUB_STATIONS.slice(range.start,range.end).map((s,offset)=>{const i=range.start+offset,saved=game.boards[puzzleKey(choice,i)];return <div class="club-cabinet-slot" key={s.id}>
        <button class={'puzzle-picture club-puzzle-box'+(saved?.completed?' is-complete':'')+(opening===i?' is-opening':'')} onClick={()=>openBox(i)} aria-label={s.title} aria-disabled={opening!==null} data-workshop-story={s.id}>
          <img class="club-box-cover" src={PUZZLE_PICTURES[s.id]} alt=""/><b>{CLUB_MAP_PLACES[s.id].name}</b><span class="club-box-open" aria-hidden="true"><Icon name="puzzle"/></span>
          {saved?.completed?<span class="puzzle-picture-state club-box-sticker"><Icon name="check"/>Geschafft!</span>:saved?.placed.length?<span class="puzzle-picture-state club-box-sticker is-progress">{saved.placed.length} / {puzzleCount(choice)} Teile</span>:null}
        </button></div>;})}</div>
    </div></section></div>
    <ClubPageControls {...range} total={CLUB_STATIONS.length} label="Puzzleschachteln" onPage={page=>{stopVoice();setGalleryOffset(page*shelfPageSize);}}/>{notice}
  </main>;

  return <main class="club-main puzzle-main">
    <div class="puzzle-toolbar"><span>{count} Teile · {PUZZLE_LEVELS[game.level].label}</span>{hasAudio([replayCue])&&<button class="club-secondary" onClick={()=>{if(speaking)stopVoice();else playAudio([replayCue],true);}} aria-label={speaking?'Vorlesen stoppen':'Puzzle erklären'}><Icon name={speaking?'stop':'sound'}/></button>}</div>
    {solved?<section class="puzzle-success" aria-label="Puzzle geschafft"><div class="puzzle-celebration" aria-hidden="true">✦ ★ ✦</div><h1 ref={heading} tabIndex={-1}>Dein Bild ist fertig!</h1><div class="puzzle-finished-image"><ClubPuzzlePicture storyId={station.id}/></div><h2>{station.title}</h2><ClubCompanion state="puzzle-done" text={station.discover.explanation} speaking={speaking} eventKey={station.id+':'+game.level} hero/><button class="club-primary" onClick={()=>nextStory===undefined?gallery():start(nextStory,game.level)}>{nextStory===undefined?'Alle Bilder ansehen':'Nächstes Puzzle'}</button>{tablet.active?<button class="club-secondary club-open-insight" onClick={()=>{stopVoice();setMore(true);}}><Icon name="book"/>Salomäh erzählt mehr</button>:<><details class="club-more"><summary><Icon name="book"/><span>Salomäh erzählt mehr</span></summary><ClubCompanion state="explain" showFigure={false} text={station.discover.insight} speaking={speaking&&audioCue===clubQuizAudio(station.id,'discover','insight')} hero>{hasAudio([clubQuizAudio(station.id,'discover','insight')])&&<button class="club-secondary" onClick={()=>{if(speaking)stopVoice();else playAudio([clubQuizAudio(station.id,'discover','insight')],true);}}><Icon name={speaking?'stop':'sound'}/>{speaking?'Stopp':'Anhören'}</button>}</ClubCompanion><p class="club-reference">In der Bibel: {station.discover.reference}</p></details></>}<div class="puzzle-success-actions"><button class="club-secondary" onClick={gallery}><Icon name="book"/>Bild wählen</button><button class="club-secondary" onClick={()=>start(game.story!,game.level)}><Icon name="puzzle"/>Nochmal puzzeln</button></div></section>:<section aria-label="Dein Bilderpuzzle">
      <h1 ref={heading} tabIndex={-1}>{station.title}</h1>
      <div class="puzzle-progress"><span>{board.placed.length} von {count} Teilen</span><div role="progressbar" aria-label="Eingesetzte Puzzleteile" aria-valuenow={board.placed.length} aria-valuemin={0} aria-valuemax={count}><span style={{width:board.placed.length/count*100+'%'}}/></div></div>
      <ClubCompanion state={reaction.state} text={feedback||(selected===null?CLUB_LINES.puzzleIntro:CLUB_LINES.puzzleSelect)} speaking={speaking} puzzlePiece={reaction.state==='puzzle'||reaction.state==='puzzle-help'||reaction.state==='retry'} eventKey={station.id+':'+game.level+':'+reaction.event} live>
        <button class="club-secondary" onClick={()=>{stopVoice();setPreview(true);}}><Icon name="search"/>Bild ansehen</button><button class="club-secondary club-hint-button" onClick={help}><Icon name="help"/>Hilf mir!</button>
      </ClubCompanion>
      <div class="puzzle-workspace"><div class="puzzle-board-space" ref={boardSpace}><div class={'puzzle-board'+(selected!==null?' has-selection':'')} style={{gridTemplateColumns:'repeat('+shape.columns+', minmax(0, 1fr))',width:tablet.active&&fit.board?fit.board+'px':undefined}} aria-label="Hier entsteht dein Bild">{Array.from({length:count},(_,slot)=>{const placed=board.placed.includes(slot);return <button key={slot} class={'puzzle-slot'+(placed?' is-placed':'')} data-puzzle-slot={slot} style={{aspectRatio:String(242*shape.rows/(154*shape.columns))}} disabled={placed} aria-label={(placed?'Eingesetzt: ':'Platz ')+slotLabel(slot,game.level)} onClick={()=>{if(selected===null){setFeedback(CLUB_LINES.puzzleFirst);react('hint');playAudio([clubLineAudio('puzzleFirst')]);}else place(selected,slot);}}>{placed?<PieceArt storyId={station.id} level={game.level} piece={slot}/>:<span class="puzzle-slot-mark" aria-hidden="true">+</span>}</button>;})}</div>
      </div><div class="puzzle-tray-space" ref={traySpace}><div ref={tray} class={'puzzle-tray puzzle-tray-'+game.level} style={{'--puzzle-piece-ratio':String(242*shape.rows/(154*shape.columns)),...(tablet.active?{gridTemplateRows:'repeat('+(tablet.columns===3?(game.level==='tricky'?3:2):(game.level==='tricky'?2:1))+', max-content)','--club-piece-width':fit.piece?fit.piece+'px':'100%'}:{})}} aria-label="Deine Puzzleteile">{board.order.map(piece=>board.placed.includes(piece)?<div key={piece} class="puzzle-piece-done" aria-hidden="true"><Icon name="check"/></div>:<button key={piece} class={'puzzle-piece'+(selected===piece?' is-selected':'')} aria-label={'Teil '+(piece+1)} aria-pressed={selected===piece} data-piece={piece} onPointerDown={e=>pointerDown(e,piece)} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={()=>{dragRef.current=null;setDrag(null);}} onClick={e=>{if(suppressClick.current.piece===piece&&performance.now()<suppressClick.current.until)return;select(piece);if(e.detail===0){const target=document.querySelector<HTMLButtonElement>('.puzzle-slot:not(:disabled)');target?.focus();}}}><PieceArt storyId={station.id} level={game.level} piece={piece}/>{selected===piece&&<span class="puzzle-selected-mark" aria-hidden="true"><Icon name="check"/></span>}</button>)}</div></div></div>

    </section>}
    {more&&<ClubDialog title="Salomäh erzählt mehr" onClose={()=>{stopVoice();setMore(false);}}><ClubCompanion state="explain" showFigure={false} text={station.discover.insight} speaking={speaking} hero>{hasAudio([clubQuizAudio(station.id,'discover','insight')])&&<button class="club-secondary" onClick={()=>{if(speaking)stopVoice();else playAudio([clubQuizAudio(station.id,'discover','insight')],true);}}><Icon name={speaking?'stop':'sound'}/>{speaking?'Stopp':'Anhören'}</button>}</ClubCompanion><p class="club-reference">In der Bibel: {station.discover.reference}</p><button class="club-primary" onClick={()=>{stopVoice();setMore(false);}}>Weiterspielen</button></ClubDialog>}
    {preview&&<ClubDialog title="So sieht dein Bild aus" onClose={()=>setPreview(false)}><div class="puzzle-preview-image"><ClubPuzzlePicture storyId={station.id}/></div><button class="club-primary" onClick={()=>setPreview(false)}>Weiterpuzzeln</button></ClubDialog>}
    {drag&&<div class="puzzle-drag-ghost" style={{left:drag.x+'px',top:drag.y+'px',width:drag.width+'px'}} aria-hidden="true"><PieceArt storyId={station.id} level={game.level} piece={drag.piece}/></div>}{notice}
  </main>;
}
