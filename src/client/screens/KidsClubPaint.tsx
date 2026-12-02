import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'preact/hooks';
import { CLUB_STATIONS } from '../../shared/kids-club';
import { CLUB_STORAGE } from '../../shared/kids-club-storage';
import { PAINT_COLORS, currentPaint, freshPaintGame, freshPaintSession, readPaintGame, updatePaint } from '../../shared/kids-club-paint';
import { CLUB_LINES, clubLineAudio } from '../../shared/kids-club-audio';
import { ClubDialog, ClubPageControls, Icon } from '../components/KidsClubUi';
import { ClubCompanion } from '../components/ClubCompanion';
import { ClubPaintCanvas, ClubPaintPreview } from '../components/ClubPaintCanvas';
import { PAINT_PAGES } from '../lib/club-paint-pages';
import { clubPage, type ClubTabletLayout } from '../lib/use-club-tablet';
import { useClubMapLayout } from '../lib/use-club-map-layout';
import { CLUB_MAP_PLACES } from '../../shared/kids-club-map';

export function KidsClubPaint({autoStart,galleryRequest,modePicker,tablet,playAudio,hasAudio,stopVoice,speaking}:{
  autoStart:boolean;galleryRequest:number;modePicker:ComponentChildren;tablet:ClubTabletLayout;playAudio:(ids:readonly string[],force?:boolean)=>void;
  hasAudio:(ids:readonly string[])=>boolean;stopVoice:()=>void;speaking:boolean;
}) {
  const [state,dispatch]=useReducer(updatePaint,undefined,()=>{try{return freshPaintSession(readPaintGame(localStorage.getItem(CLUB_STORAGE.paint))??freshPaintGame());}catch{return freshPaintSession(freshPaintGame());}});
  const started=useRef(autoStart);
  const layout=useClubMapLayout(),bookPageSize=layout.device==='phone'&&layout.orientation==='portrait'?1:2;
  const [pageOffset,setPageOffset]=useState(()=>Math.max(0,CLUB_STATIONS.findIndex(s=>s.id===state.game.story))),[color,setColor]=useState<string>(PAINT_COLORS[6].value);
  const [pageDirection,setPageDirection]=useState('forward');
  const [ready,setReady]=useState(false),[storageError,setStorageError]=useState(false),[notice,setNotice]=useState('');
  const [dialog,setDialog]=useState<'clear'|'story'|null>(null),[saved,setSaved]=useState(false);
  const heading=useRef<HTMLHeadingElement>(null),pictureSpace=useRef<HTMLDivElement>(null),canvas=useRef<HTMLCanvasElement|null>(null);
  const [pictureWidth,setPictureWidth]=useState(0),[paintEvent,setPaintEvent]=useState(0);
  const paintLine=paintEvent%4===0?'paintColorMix':'paintColor';
  const game=state.game,fills=currentPaint(game),station=CLUB_STATIONS.find(s=>s.id===game.story);
  const art=station?PAINT_PAGES[station.id]:null,range=clubPage(CLUB_STATIONS.length,Math.floor(pageOffset/bookPageSize),bookPageSize);
  const painted=Object.values(game.pages).filter(p=>Object.keys(p.fills).length>0).length;
  useLayoutEffect(()=>{try{localStorage.setItem(CLUB_STORAGE.paint,JSON.stringify(game));setStorageError(false);}catch{setStorageError(true);}},[game]);
  useEffect(()=>{
    heading.current?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});
    if(started.current)playAudio([clubLineAudio(station?'paintIntro':'paintChoose')]);
    return()=>stopVoice();
  },[game.story]);
  useLayoutEffect(()=>{
    if(!tablet.active||!station||!pictureSpace.current)return;
    const space=pictureSpace.current;
    const measure=()=>{const box=space.getBoundingClientRect();setPictureWidth(Math.max(0,Math.floor(Math.min(box.width,box.height*11/7))));};
    measure();const observer=new ResizeObserver(measure);observer.observe(space);return()=>observer.disconnect();
  },[tablet.active,game.story]);
  function open(story:string){setPageOffset(Math.max(0,CLUB_STATIONS.findIndex(s=>s.id===story)));started.current=true;setPaintEvent(0);stopVoice();setNotice('');setSaved(false);dispatch({type:'open',story});}
  function turnPage(offset:number){stopVoice();setPageDirection(offset<pageOffset?'backward':'forward');setPageOffset(offset);}
  function gallery(){started.current=true;stopVoice();setNotice('');setSaved(false);dispatch({type:'gallery'});}
  useLayoutEffect(()=>{if(galleryRequest)gallery();},[galleryRequest]);
  function download(){
    if(!canvas.current||!station)return;
    try{
      const link=document.createElement('a');link.download='biblebluff-malwerkstatt-'+station.id+'.png';link.href=canvas.current.toDataURL('image/png');document.body.append(link);link.click();link.remove();
      setSaved(true);setNotice('Dein Bild wird als PNG gespeichert.');playAudio([clubLineAudio('paintSaved')]);
    }catch{setNotice('Dein Bild konnte gerade nicht gespeichert werden. Versuche es noch einmal.');}
  }
  const storageNotice=storageError&&<p class="club-notice" role="status">Deine Farben können gerade nicht auf diesem Gerät gemerkt werden. Lass die Seite geöffnet.</p>;
  if(!station||!art)return <main class="club-main paint-gallery club-workshop-gallery" data-workshop-device={layout.device} data-workshop-orientation={layout.orientation}>
    <header class="club-workshop-heading"><div><h1 ref={heading} tabIndex={-1}>Salomähs Malbuch</h1><p>Welches Bild möchtest du ausmalen?</p></div>{modePicker}</header>
    <div class="club-workshop-stage"><aside class="club-workshop-companion"><ClubCompanion onSay={line=>playAudio([clubLineAudio(line)])} state="choose" text={CLUB_LINES.paintChoose} speaking={speaking} hero>{hasAudio([clubLineAudio('paintChoose')])&&<button class="club-secondary" onClick={()=>{if(speaking)stopVoice();else playAudio([clubLineAudio('paintChoose')],true);}}><Icon name={speaking?'stop':'sound'}/>{speaking?'Stopp':'Anhören'}</button>}</ClubCompanion><p class="paint-collection"><Icon name="paint"/>{painted} von {CLUB_STATIONS.length} Bildern bunt gemacht</p></aside>
    <section class={'club-book-area'+(bookPageSize===1?' is-single-page':'')} aria-label="Dein Malbuch">
      <div class="club-book-shell"><div class={'club-book-spread turn-'+pageDirection} key={range.start}>
      {CLUB_STATIONS.slice(range.start,range.end).map((s,index)=>{const colored=Object.keys(game.pages[s.id]?.fills??{}).length>0;return <button key={s.id} class="puzzle-picture paint-picture club-book-page" onClick={()=>open(s.id)} aria-label={s.title} data-workshop-story={s.id}>
        <span class={'club-book-status'+(colored?' is-painted':'')}>{colored?'Schon angefangen':'Neue Vorlage'}</span><ClubPaintPreview src={PAINT_PAGES[s.id].src} fills={game.pages[s.id]?.fills} preview={game.pages[s.id]?.preview}/><b>{CLUB_MAP_PLACES[s.id].name}</b><span class="club-book-action"><Icon name="paint"/>{colored?'Weitermalen':'Dieses Bild ausmalen'}</span><span class="club-book-number" aria-hidden="true">{range.start+index+1}</span>
      </button>;})}
      </div></div>
      <nav class="club-book-tabs" aria-label="Register im Malbuch">{CLUB_STATIONS.filter((_,index)=>index%2===0).map((s,index)=><button key={s.id} aria-label={'Seiten '+(index*2+1)+' und '+(index*2+2)+': '+CLUB_MAP_PLACES[s.id].name} aria-current={Math.floor(range.start/2)===index?'page':undefined} title={CLUB_MAP_PLACES[s.id].name} onClick={()=>turnPage(index*2)}><img src={PAINT_PAGES[s.id].src} alt=""/><span>{index*2+1}</span></button>)}</nav>
    </section></div>
    <ClubPageControls {...range} total={CLUB_STATIONS.length} label="Malbuchseiten" onPage={page=>turnPage(page*bookPageSize)}/>{storageNotice}
  </main>;

  return <main class="club-main paint-main">
    <div class="paint-toolbar"><h1 ref={heading} tabIndex={-1}>{station.title}</h1><button class="club-secondary paint-story-button" aria-label="Geschichte" onClick={()=>{stopVoice();setDialog('story');}}><Icon name="book"/><span>Geschichte</span></button></div>
    <div class="paint-workspace">
      <div class="paint-picture-column">
        <div class="paint-picture-space" ref={pictureSpace}><div class="paint-picture-fit" style={tablet.active&&pictureWidth?{width:pictureWidth+'px'}:undefined}>
          <ClubPaintCanvas key={station.id} src={art.src} title={station.title} fills={fills}
            onCanvas={next=>{canvas.current=next;setReady(!!next);}}
            onPreview={(signature,image)=>dispatch({type:'preview',story:station.id,signature,image})}
            onNotice={setNotice} onColor={area=>{dispatch({type:'color',area,color});setPaintEvent(n=>n+1);setSaved(false);setNotice('');playAudio([clubLineAudio((paintEvent+1)%4===0?'paintColorMix':'paintColor')]);}}/>
        </div></div>
        <ClubCompanion state={saved?'paint-done':paintEvent?'paint-color':'paint'} text={saved?CLUB_LINES.paintSaved:paintEvent?CLUB_LINES[paintLine]:CLUB_LINES.paintIntro} speaking={speaking} eventKey={station.id+':'+paintEvent}>
          {hasAudio([clubLineAudio('paintIntro')])&&<button class="club-secondary" onClick={()=>{if(speaking)stopVoice();else playAudio([clubLineAudio('paintIntro')],true);}}><Icon name={speaking?'stop':'sound'}/>{speaking?'Stopp':'Anhören'}</button>}
        </ClubCompanion>
      </div>
      <aside class="paint-tools" aria-label="Deine Malsachen">
        <fieldset class="paint-palette"><legend>Wähle deine Farbe</legend><div>{PAINT_COLORS.map(c=><button key={c.value} class={'paint-swatch'+(color===c.value?' is-selected':'')} style={{'--paint-color':c.value}} aria-label={c.name} aria-pressed={color===c.value} title={c.name} onClick={()=>setColor(c.value)}><span aria-hidden="true">{c.value==='#ffffff'?<Icon name="erase"/>:color===c.value?<Icon name="check"/>:null}</span></button>)}</div></fieldset>
        <div class="paint-history"><button class="club-secondary" disabled={!state.past.length} onClick={()=>{dispatch({type:'undo'});setSaved(false);setNotice('');}} aria-label="Letzte Farbe rückgängig"><Icon name="undo"/><span>Zurück</span></button><button class="club-secondary" disabled={!state.future.length} onClick={()=>{dispatch({type:'redo'});setSaved(false);setNotice('');}} aria-label="Farbe wiederholen"><Icon name="redo"/><span>Wiederholen</span></button></div>
        <button class="club-primary paint-save" disabled={!ready} onClick={download}><Icon name="download"/>Bild speichern</button>
        <button class="club-secondary paint-clear" disabled={!Object.keys(fills).length} onClick={()=>{stopVoice();setDialog('clear');}}><Icon name="erase"/>Neu ausmalen</button>
        <p class="paint-auto-save">Deine Farben bleiben auf diesem Gerät.</p>
      </aside>
    </div>
    {notice&&<p class="paint-notice" role="status">{notice}</p>}{storageNotice}
    {dialog==='story'&&<ClubDialog title={station.title} onClose={()=>setDialog(null)}><ClubCompanion state="explain" text={art.thought} hero/><p>{station.discover.context}</p><p class="club-reference">In der Bibel: {station.discover.reference}</p><button class="club-primary" onClick={()=>setDialog(null)}>Weitermalen</button></ClubDialog>}
    {dialog==='clear'&&<ClubDialog title="Dieses Bild neu ausmalen?" onClose={()=>setDialog(null)}><p>Die Farben in diesem Bild werden wieder weiß.</p><div class="club-dialog-actions"><button class="club-primary" onClick={()=>setDialog(null)}>Weitermalen</button><button class="club-secondary" onClick={()=>{dispatch({type:'clear'});setDialog(null);setSaved(false);setNotice('');}}>Ja, neu ausmalen</button></div></ClubDialog>}
  </main>;
}
