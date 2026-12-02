import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { CLUB_STATIONS, clubRiddle, freshClubGame, readClubGame, updateClubGame, type ClubAction, type ClubLevel, type ClubGame } from '../../shared/kids-club';
import { clubStoryBoard, clubStoryStars, freshClubStories, readClubStories, updateClubStories } from '../../shared/kids-club-stories';
import { CLUB_STORAGE, resetClubProgress } from '../../shared/kids-club-storage';
import { ClubDialog, ClubModePicker, ClubPageControls, Icon, Stars, type ClubMode } from '../components/KidsClubUi';
import { KidsClubPuzzle } from './KidsClubPuzzle';
import { KidsClubPaint } from './KidsClubPaint';
import { KidsClubHome } from './KidsClubHome';
import { ClubPicture } from '../components/ClubPicture';
import { ClubPuzzlePicture as ClubStoryPicture } from '../components/ClubPuzzlePicture';
import { ClubCompanion } from '../components/ClubCompanion';
import { CLUB_LINES, clubLineAudio, clubQuizAudio, type ClubLine } from '../../shared/kids-club-audio';
import { useClubAudio } from '../lib/use-club-audio';
import './kids-club.css';
import './club-companion.css';
import { clubPage, useClubTablet } from '../lib/use-club-tablet';
import './kids-club-tablet.css';
import './kids-club-paint.css';
import './kids-club-layout.css';
import './kids-club-home.css';
import './kids-club-theme.css';

const SAVE=CLUB_STORAGE.quiz;
const MODE_SAVE=CLUB_STORAGE.mode;
type ClubModal = 'menu'|'album'|'help'|'restart'|'reset-all'|'hint'|'story'|'insight'|null;
export function KidsClubPage() {
  const tablet=useClubTablet(),[storyPage,setStoryPage]=useState(0);
  const storyRange=clubPage(CLUB_STATIONS.length,storyPage,tablet.pageSize);
  const [mode,setMode]=useState<ClubMode>(()=>{try{const requested=new URLSearchParams(window.location.search).get('mode');if(requested==='puzzle'||requested==='quiz'||requested==='paint')return requested;const saved=localStorage.getItem(MODE_SAVE);return saved==='puzzle'||saved==='paint'?saved:'quiz';}catch{return 'quiz';}});
  const [home,setHome]=useState(()=>{try{return !['quiz','puzzle','paint'].includes(new URLSearchParams(window.location.search).get('mode')??'');}catch{return true;}});
  const [galleryRequest,setGalleryRequest]=useState(0),[childRound,setChildRound]=useState(0);
  const [journey,setJourney]=useState(()=>{try{return readClubGame(localStorage.getItem(SAVE)) || freshClubGame();}catch{return freshClubGame();}});
  const [stories,setStories]=useState(()=>{try{return readClubStories(localStorage.getItem(CLUB_STORAGE.stories))||freshClubStories();}catch{return freshClubStories();}});
  const [sound,setSound]=useState(true), [started,setStarted]=useState(false);
  const [reaction,setReaction]=useState<'question'|'wait'|'hint'|'retry'>('question');
  const audio=useClubAudio(sound), speaking=audio.speaking, spokenAnswer=audio.answer;
  const audioError=audio.error, setAudioError=audio.setError;
  const [modal,setModal]=useState<ClubModal>(null), [pendingLevel,setPendingLevel]=useState<ClubLevel>('discover');
  const [storageError,setStorageError]=useState(false), [resetError,setResetError]=useState('');
  const heading=useRef<HTMLHeadingElement>(null);
  const stationCount=CLUB_STATIONS.length;
  const freePlay=stories.view!=='journey', board=clubStoryBoard(stories), singleStory=stories.view==='play'&&!!board;
  // The question UI is shared; only the journey is stored as a sequential ClubGame.
  const game:ClubGame=singleStory?{...journey,step:stories.story!,level:stories.level,phase:board!.earned?'reveal':'question',wrong:board!.wrong,hinted:board!.hinted}:journey;
  const collectedStars=freePlay?clubStoryStars(stories):journey.stars, collectedCount=collectedStars.filter(n=>n>0).length;
  const currentLevel=freePlay?stories.level:journey.level;
  const riddle=clubRiddle(game), station=CLUB_STATIONS[Math.min(game.step,stationCount-1)], total=collectedStars.reduce((a,b)=>a+b,0);
  const canSpeak=audio.any, questionCue=clubQuizAudio(station.id,game.level,'question');
  const questionPlaybackCue=audio.available([questionCue])?questionCue:clubLineAudio('question');
  const questionAudio=audio.available([questionPlaybackCue]);
  const puzzleInstructionLine:ClubLine=audio.available([clubLineAudio('puzzleInstructions')])?'puzzleInstructions':'puzzleIntro';
  const stopVoice=audio.stop;
  const sayLine=(line:ClubLine,force=false)=>audio.play([clubLineAudio(line)],force);
  function readQuestion(force=false){audio.play([questionPlaybackCue],force);}
  function act(action:ClubAction){setStarted(true);if(singleStory&&(action.type==='answer'||action.type==='hint'))setStories(g=>updateClubStories(g,action));else setJourney(g=>updateClubGame(g,action));}
  function choose(index:number){
    act({type:'answer',index});
    if(index!==riddle.correct){setReaction('retry');sayLine('retry');}
  }
  function chooseStories(){stopVoice();setAudioError('');setStories(g=>updateClubStories(g,{type:'gallery'}));setModal(null);setStarted(true);}
  function continueJourney(){stopVoice();setAudioError('');setStories(g=>updateClubStories(g,{type:'journey'}));setModal(null);setStarted(true);}
  function chooseStory(story:number){stopVoice();setAudioError('');setStories(g=>updateClubStories(g,{type:'start',story}));setStarted(true);}
  function nextRiddle(){if(singleStory){chooseStories();return;}setStarted(true);setJourney(g=>{const next=updateClubGame(g,{type:'next'});return next.phase==='map'?updateClubGame(next,{type:'start'}):next;});}
  function pause(){if(freePlay){chooseStories();return;}stopVoice();setAudioError('');setJourney(g=>g.phase==='reveal'?updateClubGame(g,{type:'next'}):g.phase==='question'?{...g,phase:'map'}:g);setModal(null);}
  function restart(level:ClubLevel){stopVoice();setAudioError('');setJourney(freshClubGame(level));setStories(g=>updateClubStories(g,{type:'journey'}));setModal(null);setStarted(true);}
  function startNewChild(){
    stopVoice();setResetError('');
    let reset=false;try{reset=resetClubProgress(localStorage,crypto.randomUUID());}catch{}
    if(!reset){setResetError('Das Zurücksetzen hat nicht vollständig geklappt. Bitte versuche es noch einmal.');return;}
    setChildRound(n=>n+1);setJourney(freshClubGame());setStories(freshClubStories());setMode('quiz');setHome(true);setGalleryRequest(0);setPendingLevel('discover');setSound(true);setStarted(false);setAudioError('');setStorageError(false);setModal(null);
    try{const url=new URL(window.location.href);url.searchParams.delete('mode');window.history.replaceState(null,'',url);}catch{}
    window.scrollTo({top:0,behavior:'instant'});
    requestAnimationFrame(()=>heading.current?.focus({preventScroll:true}));
  }
  function changeLevel(level:ClubLevel){if(freePlay){stopVoice();setStories(g=>updateClubStories(g,{type:'level',level}));setModal(null);return;}if(level===journey.level)return;if(journey.step>0||journey.phase!=='map'){setPendingLevel(level);setModal('restart');}else setJourney(freshClubGame(level));}
  function changeMode(next:ClubMode){setHome(false);setGalleryRequest(0);stopVoice();setAudioError('');setMode(next);setModal(null);setStarted(true);try{const url=new URL(window.location.href);url.searchParams.set('mode',next);window.history.replaceState(null,'',url);}catch{}}
  function goHome(){stopVoice();setAudioError('');setHome(true);setGalleryRequest(0);setModal(null);try{const url=new URL(window.location.href);url.searchParams.delete('mode');window.history.replaceState(null,'',url);}catch{}}
  function goToSelection(){stopVoice();setModal(null);if(mode==='quiz')chooseStories();else setGalleryRequest(n=>n+1);}
  useEffect(()=>{try{localStorage.setItem(MODE_SAVE,mode);}catch{}},[mode]);
  function toggleSound(){setSound(!sound);setAudioError('');if(sound)stopVoice();}
  useLayoutEffect(()=>{try{localStorage.setItem(SAVE,JSON.stringify(journey));localStorage.setItem(CLUB_STORAGE.stories,JSON.stringify(stories));setStorageError(false);}catch{setStorageError(true);}},[journey,stories]);
  useEffect(()=>{
    document.title='Biblebluff Kids Club · Dein Bibelabenteuer';
    const onHide=()=>{if(document.hidden)stopVoice();};document.addEventListener('visibilitychange',onHide);
    return()=>{stopVoice();document.removeEventListener('visibilitychange',onHide);};
  },[]);
  useEffect(()=>{
    requestAnimationFrame(()=>{heading.current?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});});
    if(home||!started||modal||mode!=='quiz')return;
    if(freePlay&&!singleStory){sayLine('chooseStory');return;}
    if(game.phase==='question')readQuestion();
    else if(game.phase==='reveal')audio.play([clubLineAudio('correct'),clubQuizAudio(station.id,game.level,'explanation'),clubLineAudio(singleStory?'chooseNext':'next')]);
    else if(game.phase==='finished')sayLine('finish');
    else if(game.phase==='map')sayLine('welcome');
  },[game.phase,game.step,game.level,mode,stories.view,home]);
  useEffect(()=>{
    if(home||mode!=='quiz'||game.phase!=='question'||freePlay&&!singleStory)return;
    setReaction('question');
    const timer=window.setTimeout(()=>setReaction(previous=>previous==='question'?'wait':previous),1800);
    return()=>window.clearTimeout(timer);
  },[game.phase,game.step,game.level,mode,stories.view,home]);
  useEffect(()=>{if(modal){stopVoice();if(modal==='hint')audio.play([clubQuizAudio(station.id,game.level,'hint')]);}},[modal]);
  useEffect(()=>{
    const onReset=(event:StorageEvent)=>{
      if(event.storageArea!==localStorage||event.key!==CLUB_STORAGE.reset||!event.newValue)return;
      stopVoice();const url=new URL(window.location.href);url.searchParams.delete('mode');window.location.replace(url.href);
    };
    window.addEventListener('storage',onReset);return()=>window.removeEventListener('storage',onReset);
  },[]);


  return <div data-club-mode={home?undefined:mode} class={'club'+(tablet.active?' club-tablet':'')+' club-mode-'+(home?'home':mode)+' club-view-'+(freePlay&&!singleStory?'stories':game.phase)}>
    <header class="club-header">
      <div class="club-brand"><img src="/logo-mark.svg" alt=""/><span>Biblebluff<span class="club-brand-tag">KIDS <b>CLUB</b></span></span></div>
      <div class="club-header-actions">{speaking&&<button class="club-menu-button club-header-stop" onClick={stopVoice} aria-label="Vorlesen stoppen"><Icon name="stop"/><span class="club-stop-label">Stopp</span></button>}<nav class="club-global-nav" aria-label="Spielnavigation"><button class="club-menu-button" onClick={goHome} aria-current={home?'page':undefined}><Icon name="home"/><span>Start</span></button><button class="club-menu-button" onClick={goToSelection} disabled={home}><Icon name="book"/><span>Zur Auswahl</span></button><button class="club-menu-button" onClick={()=>setModal('help')} aria-haspopup="dialog"><Icon name="help"/><span>Hilfe</span></button><button class="club-menu-button" onClick={()=>setModal('menu')} aria-haspopup="dialog"><Icon name="menu"/><span>Menü</span></button></nav></div>
    </header>
    {home&&<KidsClubHome key={childRound} onSay={line=>sayLine(line)} onChoose={changeMode} heading={heading} speaking={speaking} canListen={audio.available([clubLineAudio('welcome')])} onListen={()=>speaking?stopVoice():sayLine('welcome',true)}/>}
    {!home&&mode==='quiz'&&<main class="club-main">
      {!freePlay&&game.phase!=='finished'&&<div class="club-progress"><span>Geschichte {game.step+1} von {stationCount}</span><div role="progressbar" aria-label="Gesammelte Karten" aria-valuenow={collectedCount} aria-valuemin={0} aria-valuemax={stationCount}><span style={{width:(collectedCount/stationCount*100)+'%'}}/></div></div>}

      {freePlay&&!singleStory&&<section class="club-story-gallery" aria-label="Geschichte wählen">
        <div class="club-gallery-top"><div class="club-gallery-heading"><ClubModePicker mode={mode} onChange={changeMode}/><h1 ref={heading} tabIndex={-1}>Welche Geschichte wählst du?</h1></div>
        <ClubCompanion onSay={line=>sayLine(line)} state="choose" text={CLUB_LINES.chooseStory} speaking={speaking} hero>{audio.available([clubLineAudio('chooseStory')])&&<button class="club-secondary" onClick={()=>{if(speaking)stopVoice();else sayLine('chooseStory',true);}}><Icon name={speaking?'stop':'sound'}/>{speaking?'Stopp':'Anhören'}</button>}</ClubCompanion></div>
        <div class="club-gallery-options">
        <fieldset class="club-level club-story-levels"><legend>Wie möchtest du rätseln?</legend>{(['discover','detective'] as const).map(level=><button key={level} class={stories.level===level?'is-selected':''} aria-pressed={stories.level===level} onClick={()=>changeLevel(level)}><Icon name={level==='discover'?'search':'star'}/><b>{level==='discover'?'Einfach':'Knifflig'}</b></button>)}</fieldset>
        <button class="club-secondary club-journey-link" onClick={continueJourney}><Icon name="home"/>{journey.step===0&&journey.phase==='map'?'Alle Geschichten der Reihe nach':'Zurück zu meiner Reise'}</button>
        <p class="club-story-collection"><Icon name="book"/>{collectedCount} von {stationCount} Geschichten entdeckt</p></div>
        <div class="club-story-grid" style={tablet.active?{gridTemplateRows:'repeat('+Math.ceil((storyRange.end-storyRange.start)/tablet.columns)+', minmax(0, 1fr))'}:undefined}>{CLUB_STATIONS.slice(storyRange.start,storyRange.end).map((s,offset)=>{const i=storyRange.start+offset;return <button key={s.id} class={'club-story-card'+(collectedStars[i]>0?' is-collected':'')} onClick={()=>chooseStory(i)}><ClubStoryPicture storyId={s.id}/><b>{s.title}</b>{collectedStars[i]>0?<span class="club-story-state"><Icon name="check"/>Entdeckt <Stars count={collectedStars[i]}/></span>:stories.boards[stories.level+':'+i]?<span class="club-story-state">Weiterrätseln</span>:null}</button>;})}</div>
        {tablet.active&&<ClubPageControls {...storyRange} total={stationCount} label="Geschichten" onPage={page=>{stopVoice();setStoryPage(page);}}/>}
      </section>}

      {singleStory&&<div class="club-story-toolbar"><span>{stories.level==='discover'?'Einfach':'Knifflig'}</span></div>}

      {!freePlay&&game.phase==='map'&&<section class="club-welcome" aria-label="Dein Abenteuer">
        <ClubModePicker mode={mode} onChange={changeMode}/><h1 ref={heading} tabIndex={-1}>{game.step===0?'Hallo, Bibelentdecker!':'Dein Abenteuer geht weiter!'}</h1>
        <p class="club-welcome-intro">Wir entdecken die Bibel. Du tippst auf ein Bild.</p>
        <div class="club-welcome-scene"><ClubCompanion onSay={line=>sayLine(line)} state="welcome" text={CLUB_LINES.welcome} speaking={speaking} hero>{audio.available([clubLineAudio('welcome')])&&<button class="club-secondary" onClick={()=>{if(speaking)stopVoice();else sayLine('welcome',true);}}><Icon name={speaking?'stop':'sound'}/>{speaking?'Stopp':'Anhören'}</button>}</ClubCompanion><div class="club-next-story"><ClubStoryPicture storyId={station.id}/><h2>{station.title}</h2></div></div>
        <div class="club-welcome-actions">
        <button class="club-primary club-start" onClick={()=>act({type:'start'})}><Icon name="play"/>{game.step===0?'Los geht’s!':'Weiterspielen'}</button>
        <button class="club-secondary club-choose-story" onClick={chooseStories}><Icon name="book"/>Geschichte wählen</button>
        <button class="club-secondary" onClick={()=>setModal('album')}><Icon name="book"/>Meine Karten <span class="club-count">{game.stars.length}</span></button>
        </div>
        <p class="club-no-rush">Du hast Zeit. Ich helfe dir!</p>
        <div class="club-how"><span><Icon name="book"/><b>Entdecke Geschichten</b></span><span><Icon name="search"/><b>Tippe ein Bild an</b></span><span><Icon name="book"/><b>Sammle Karten</b></span></div>

      </section>}

      {(!freePlay||singleStory)&&game.phase==='question'&&<section class="club-play" aria-label="Dein Bibelrätsel">
        <h1 ref={heading} tabIndex={-1}>{riddle.question}</h1>
        <ClubCompanion state={reaction} text={CLUB_LINES[reaction]} speaking={speaking} eventKey={station.id+':'+game.level+':'+game.wrong.length}>
          {questionAudio&&<button class="club-audio" onClick={()=>{setStarted(true);if(speaking)stopVoice();else readQuestion(true);}}><Icon name={speaking?'stop':'sound'}/>{speaking?'Stopp':'Anhören'}</button>}
        </ClubCompanion>
        <div class="club-answer-grid">{riddle.answers.map((answer,i)=><button key={i} class={'club-answer answer-'+i+(game.wrong.includes(i)?' is-wrong':'')+(spokenAnswer===i?' is-speaking':'')} disabled={game.wrong.includes(i)} onClick={()=>choose(i)} aria-label={'Bild '+(i+1)+': '+answer.text}><span class="club-answer-number" aria-hidden="true">{game.wrong.includes(i)?<Icon name="close"/>:i+1}</span><span class="club-answer-art"><ClubPicture motif={answer.picture}/></span><b>{answer.text}</b></button>)}</div>
        {game.wrong.length>0&&<p class="club-encouragement" role="status">Versuch’s noch mal. Du schaffst das!</p>}
        <div class="club-question-actions"><button class="club-secondary club-hint-button" onClick={()=>{act({type:'hint'});setReaction('hint');if(tablet.active)setModal('hint');else audio.play([clubQuizAudio(station.id,game.level,'hint')]);}} aria-expanded={tablet.active?modal==='hint':game.hinted} aria-controls="club-hint"><Icon name="search"/>Hilf mir!</button>{tablet.active&&<button class="club-secondary" onClick={()=>setModal('story')}><Icon name="book"/>Geschichte lesen</button>}</div>
        {game.hinted&&!tablet.active&&<p id="club-hint" class="club-hint" role="status">{riddle.hint}</p>}
        {!tablet.active&&<details class="club-story"><summary>Geschichte lesen</summary><p>{riddle.context}</p></details>}
      </section>}

      {(!freePlay||singleStory)&&game.phase==='reveal'&&<section class="club-result" aria-label="Rätsel gelöst">
        <div class="club-result-heading"><span class="club-result-check"><Icon name="check"/>Richtig!</span><Stars count={singleStory?board!.earned:game.stars[game.step]}/></div>
        <h1 ref={heading} tabIndex={-1}>{riddle.answers[riddle.correct].text}</h1>
        <div class="club-result-scene"><div class="club-correct-art"><ClubPicture motif={riddle.answers[riddle.correct].picture}/></div><ClubCompanion state="success" text={riddle.explanation} speaking={speaking} eventKey={station.id+':'+game.level} hero/></div>
        <p class="club-card-earned"><Icon name="book"/>{singleStory?'Deine Karte für diese Geschichte!':'Eine neue Karte für dich!'}</p>
        <div class="club-next-bar"><button class="club-primary" onClick={nextRiddle}>{singleStory?'Weitere Geschichte wählen':game.step===stationCount-1?'Geschafft!':'Weiter'}</button></div>
        {tablet.active?<button class="club-secondary club-open-insight" onClick={()=>setModal('insight')}><Icon name="book"/>Salomäh erzählt mehr</button>:<><details class="club-more"><summary><Icon name="book"/><span>Salomäh erzählt mehr</span></summary><ClubCompanion state="explain" showFigure={false} text={riddle.insight} speaking={speaking&&audio.cue===clubQuizAudio(station.id,game.level,'insight')} hero>
          {audio.available([clubQuizAudio(station.id,game.level,'insight')])&&<button class="club-secondary" onClick={()=>{if(speaking)stopVoice();else audio.play([clubQuizAudio(station.id,game.level,'insight')],true);}}><Icon name={speaking?'stop':'sound'}/>{speaking?'Stopp':'Anhören'}</button>}
        </ClubCompanion><p class="club-reference">In der Bibel: {riddle.reference}</p></details></>}
        {audio.available([clubQuizAudio(station.id,game.level,'explanation')])&&<button class="club-secondary" onClick={()=>{if(speaking)stopVoice();else audio.play([clubQuizAudio(station.id,game.level,'explanation')],true);}}><Icon name={speaking?'stop':'sound'}/>{speaking?'Stopp':'Noch mal hören'}</button>}
      </section>}

      {!freePlay&&game.phase==='finished'&&<section class="club-finish"><div class="club-finish-sparks" aria-hidden="true">✦ ★ ✦</div><h1 ref={heading} tabIndex={-1}>Geschafft!</h1><ClubCompanion onSay={line=>sayLine(line)} state="finish" text={CLUB_LINES.finish} speaking={speaking} hero/><p>Du hast alle {stationCount} Karten gesammelt!</p><div class="club-finish-cards">{CLUB_STATIONS.map(s=><div key={s.id}><ClubStoryPicture storyId={s.id}/></div>)}</div><button class="club-primary" onClick={()=>setModal('album')}><Icon name="book"/>Meine Karten</button><button class="club-secondary" onClick={chooseStories}><Icon name="book"/>Geschichte wählen</button><button class="club-secondary" onClick={()=>{setPendingLevel(game.level);setModal('restart');}}><Icon name="play"/>Nochmal spielen</button></section>}
      {audioError&&<p class="club-notice" role="status">{audioError}</p>}
      {storageError&&<p class="club-notice" role="status">Dein Spielstand kann gerade nicht gespeichert werden. Lass die Seite geöffnet.</p>}
    </main>}
    {!home&&mode==='puzzle'&&<KidsClubPuzzle autoStart={started} galleryRequest={galleryRequest} modePicker={<ClubModePicker mode={mode} onChange={changeMode}/>} playAudio={audio.play} hasAudio={audio.available} stopVoice={stopVoice} speaking={speaking} audioCue={audio.cue} tablet={tablet}/>}
    {!home&&mode==='paint'&&<KidsClubPaint autoStart={started} galleryRequest={galleryRequest} modePicker={<ClubModePicker mode={mode} onChange={changeMode}/>} tablet={tablet} playAudio={audio.play} hasAudio={audio.available} stopVoice={stopVoice} speaking={speaking}/>}
    {!home&&mode!=='quiz'&&audioError&&<p class="club-notice" role="status">{audioError}</p>}
    {!home&&mode==='quiz'&&(!singleStory&&freePlay||game.phase==='map')&&<footer class="club-footer"><a href="/">Biblebluff</a><a href="/impressum">Impressum</a><a href="/datenschutz">Datenschutz</a></footer>}

    {modal==='menu'&&<ClubDialog title="Dein Club" onClose={()=>setModal(null)}>
      <ClubModePicker mode={mode} onChange={changeMode}/><div class="club-menu-list">{!home&&mode==='quiz'&&<><button class="club-secondary" onClick={chooseStories}><Icon name="book"/>Geschichte wählen</button>{freePlay&&<button class="club-secondary" onClick={continueJourney}><Icon name="home"/>Zurück zu meiner Reise</button>}<button class="club-secondary" onClick={()=>setModal('album')}><Icon name="book"/>Meine Karten <b>{collectedCount} / {stationCount}</b></button></>}<button class="club-secondary" onClick={()=>setModal('help')}><Icon name="help"/>So geht’s</button>{canSpeak&&<button class="club-secondary" aria-pressed={sound} onClick={toggleSound}><Icon name={sound?'sound':'mute'}/>{sound?'Vorlesen: an':'Vorlesen: aus'}</button>}{!home&&mode==='quiz'&&(!freePlay||singleStory)&&(game.phase==='question'||game.phase==='reveal')&&<button class="club-secondary" onClick={pause}><Icon name="home"/>Pause machen</button>}</div>
      <button class="club-secondary club-new-child" onClick={()=>{setResetError('');setModal('reset-all');}}><Icon name="play"/>Für ein neues Kind starten</button>
      {!home&&mode==='quiz'&&<details class="club-settings"><summary>Schwierigkeit ändern</summary><fieldset class="club-level"><legend>Wie möchtest du spielen?</legend><button class={currentLevel==='discover'?'is-selected':''} onClick={()=>changeLevel('discover')} aria-pressed={currentLevel==='discover'}><Icon name="search"/><b>Einfach</b><span>Für den Anfang · ab 6 Jahren</span></button><button class={currentLevel==='detective'?'is-selected':''} onClick={()=>changeLevel('detective')} aria-pressed={currentLevel==='detective'}><Icon name="star"/><b>Knifflig</b><span>Wenn du schon viel weißt</span></button></fieldset></details>}
      {!home&&mode==='quiz'&&<p class="club-menu-score"><Icon name="star"/>{total} Sterne gesammelt</p>}<button class="club-primary" onClick={()=>setModal(null)}>{home?'Zurück':'Weiterspielen'}</button><nav class="club-menu-links" aria-label="Weitere Seiten"><a href="/">Biblebluff</a><a href="/impressum">Impressum</a><a href="/datenschutz">Datenschutz</a></nav>
    </ClubDialog>}
    {modal==='album'&&<ClubDialog title="Meine Karten" onClose={()=>setModal(null)}><p>Du hast {collectedCount} von {stationCount} Karten gesammelt{freePlay?' · freie Auswahl':' · deine Reise'}.</p><div class="club-album">{CLUB_STATIONS.map((s,i)=><article key={s.id} class={collectedStars[i]>0?'is-collected':'is-uncollected'}>{collectedStars[i]>0?<ClubStoryPicture storyId={s.id}/>:<span class="club-card-mystery" aria-hidden="true">?</span>}<h3>{collectedStars[i]>0?s.sticker:'Noch versteckt'}</h3>{collectedStars[i]>0&&<Stars count={collectedStars[i]}/>}</article>)}</div><button class="club-primary" onClick={()=>setModal(null)}>Weiterspielen</button></ClubDialog>}
    {modal==='help'&&home&&<ClubDialog title="Deine drei Spiele" onClose={()=>setModal(null)}><ol class="club-help-list"><li><Icon name="search"/><span><b>Bibelrätsel</b> Tippe auf die passende Antwort.</span></li><li><Icon name="puzzle"/><span><b>Puzzle</b> Setze die Teile zu einem Bild zusammen.</span></li><li><Icon name="paint"/><span><b>Malwerkstatt</b> Wähle eine Farbe und mache dein Bild bunt.</span></li></ol><p>Mit dem Haus kommst du immer zurück zum Start. Deine Spielstände bleiben erhalten.</p><button class="club-primary" onClick={()=>setModal(null)}>Alles klar!</button></ClubDialog>}
    {modal==='help'&&!home&&mode==='quiz'&&<ClubDialog title="So geht’s" onClose={()=>setModal(null)}><ol class="club-help-list"><li><Icon name="book"/><span><b>Schau dir die Frage an.</b> Wir entdecken die Bibel.</span></li><li><Icon name="search"/><span><b>Tippe auf ein Bild.</b> Welches passt zur Frage?</span></li><li><Icon name="book"/><span><b>Sammle deine Karte!</b> Dann geht’s weiter.</span></li></ol><p>Du weißt nicht weiter? Tippe auf <b>„Hilf mir!“</b>. Du darfst es immer noch einmal versuchen.</p>{audio.available([clubLineAudio('quizHelp')])&&<button class="club-secondary" onClick={()=>sayLine('quizHelp',true)}><Icon name="sound"/>Anhören</button>}<button class="club-primary" onClick={()=>setModal(null)}>Alles klar!</button><details class="club-settings"><summary>Für Begleitpersonen</summary><p>Mit „Geschichte wählen“ kannst du jedes Rätsel direkt spielen. Die Reise der Reihe nach hat einen eigenen Spielstand.</p><p>Die Texte stehen in den Sprechblasen. Eigene Sprachaufnahmen können später ergänzt werden. Der Spielstand bleibt auf diesem Gerät gespeichert.</p><p>Beim ersten Versuch gibt es drei Sterne. Ein Tipp oder ein weiterer Versuch kostet einen Stern. Eine Karte und mindestens einen Stern gibt es immer.</p></details></ClubDialog>}
    {modal==='help'&&!home&&mode==='puzzle'&&<ClubDialog title="So puzzelst du" onClose={()=>setModal(null)}><ol class="club-help-list"><li><Icon name="puzzle"/><span><b>Wähle ein Bild.</b> Du kannst mit 4, 6 oder 12 Teilen spielen.</span></li><li><Icon name="search"/><span><b>Tippe ein Teil an.</b> Tippe dann auf seinen Platz im Bild. Du kannst es auch dorthin ziehen.</span></li><li><Icon name="check"/><span><b>Setze das Bild zusammen!</b> Ein passendes Teil bleibt liegen.</span></li></ol><p>"Bild ansehen" zeigt dir die Vorlage. Mit "Hilf mir!" setze ich ein Teil für dich ein. Du hast alle Zeit der Welt.</p>{audio.available([clubLineAudio(puzzleInstructionLine)])&&<button class="club-secondary" onClick={()=>{if(speaking)stopVoice();else sayLine(puzzleInstructionLine,true);}}><Icon name={speaking?'stop':'sound'}/>{speaking?'Stopp':'Anhören'}</button>}<button class="club-primary" onClick={()=>setModal(null)}>Alles klar!</button></ClubDialog>}
    {modal==='help'&&!home&&mode==='paint'&&<ClubDialog title="So malst du" onClose={()=>setModal(null)}><ol class="club-help-list"><li><Icon name="book"/><span><b>Wähle ein Bild.</b> Alle Geschichten warten auf deine Farben.</span></li><li><Icon name="paint"/><span><b>Wähle eine Farbe.</b> Tippe dann auf eine Fläche im Bild.</span></li><li><Icon name="erase"/><span><b>Du kannst alles ändern.</b> Weiß macht eine Fläche wieder weiß. Mit Zurück nimmst du die letzte Farbe zurück.</span></li><li><Icon name="download"/><span><b>Bewahre dein Bild auf.</b> Mit Bild speichern bekommst du dein Bild als PNG.</span></li></ol><p>Deine Farben werden auf diesem Gerät gemerkt. Du kannst später weitermalen.</p><button class="club-primary" onClick={()=>setModal(null)}>Alles klar!</button></ClubDialog>}
    {modal==='hint'&&<ClubDialog title="Salomäh hilft dir" onClose={()=>setModal(null)}><div id="club-hint"><ClubCompanion state="hint" text={riddle.hint} speaking={speaking} hero/></div><button class="club-primary" onClick={()=>setModal(null)}>Weiter rätseln</button></ClubDialog>}
    {modal==='story'&&<ClubDialog title={station.title} onClose={()=>setModal(null)}><ClubCompanion state="explain" text={riddle.context} hero/><button class="club-primary" onClick={()=>setModal(null)}>Weiter rätseln</button></ClubDialog>}
    {modal==='insight'&&<ClubDialog title="Salomäh erzählt mehr" onClose={()=>setModal(null)}><ClubCompanion state="explain" showFigure={false} text={riddle.insight} speaking={speaking} hero>{audio.available([clubQuizAudio(station.id,game.level,'insight')])&&<button class="club-secondary" onClick={()=>{if(speaking)stopVoice();else audio.play([clubQuizAudio(station.id,game.level,'insight')],true);}}><Icon name={speaking?'stop':'sound'}/>{speaking?'Stopp':'Anhören'}</button>}</ClubCompanion><p class="club-reference">In der Bibel: {riddle.reference}</p><button class="club-primary" onClick={()=>setModal(null)}>Weiterspielen</button></ClubDialog>}
    {modal==='reset-all'&&<ClubDialog title="Ganz von vorne starten?" onClose={()=>setModal(null)}><p>Für das nächste Kind beginnt alles wieder bei null.</p><ul class="club-reset-list"><li>Alle Rätsel, Sterne und Sammelkarten werden zurückgesetzt – in der Reise und in der freien Auswahl.</li><li>Alle Puzzle-Fortschritte werden gelöscht – bei 4, 6 und 12 Teilen.</li><li>Alle Farben und Bilder in der Malwerkstatt werden zurückgesetzt.</li></ul><p>Das gilt für den Kids Club auf diesem Gerät. Die bisherigen Fortschritte können danach nicht wiederhergestellt werden.</p>{resetError&&<p class="club-notice" role="alert">{resetError}</p>}<div class="club-dialog-actions"><button class="club-primary" onClick={()=>setModal(null)}>Weiterspielen</button><button class="club-secondary club-reset-confirm" onClick={startNewChild}>Ja, alles zurücksetzen</button></div></ClubDialog>}
    {modal==='restart'&&<ClubDialog title="Neu anfangen?" onClose={()=>setModal(null)}><p>Du beginnst wieder beim ersten Rätsel und sammelst deine Karten neu.</p><fieldset class="club-level"><legend>Wähle dein Spiel</legend><button class={pendingLevel==='discover'?'is-selected':''} aria-pressed={pendingLevel==='discover'} onClick={()=>setPendingLevel('discover')}><Icon name="search"/><b>Einfach</b></button><button class={pendingLevel==='detective'?'is-selected':''} aria-pressed={pendingLevel==='detective'} onClick={()=>setPendingLevel('detective')}><Icon name="star"/><b>Knifflig</b></button></fieldset><div class="club-dialog-actions"><button class="club-primary" onClick={()=>setModal(null)}>Hier weiterspielen</button><button class="club-secondary" onClick={()=>restart(pendingLevel)}>Neu anfangen</button></div></ClubDialog>}
  </div>;
}
