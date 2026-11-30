import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { CLUB_STATIONS, clubRiddle, freshClubGame, readClubGame, updateClubGame, type ClubAction, type ClubLevel } from '../../shared/kids-club';
import { CLUB_STORAGE, resetClubProgress } from '../../shared/kids-club-storage';
import { ClubDialog, ClubModePicker, Icon, Stars, type ClubMode } from '../components/KidsClubUi';
import { KidsClubPuzzle } from './KidsClubPuzzle';
import { ClubPicture } from '../components/ClubPicture';
import { ProfessorBluff } from '../components/ProfessorBluff';
import '../components/professor-bluff.css';
import './kids-club.css';

const SAVE=CLUB_STORAGE.quiz;
const MODE_SAVE=CLUB_STORAGE.mode;
type SpeechPart = {text:string;answer?:number};
type ClubModal = 'menu'|'album'|'help'|'restart'|'reset-all'|null;
export function KidsClubPage() {
  const [mode,setMode]=useState<ClubMode>(()=>{try{const requested=new URLSearchParams(window.location.search).get('mode');if(requested==='puzzle'||requested==='quiz')return requested;return localStorage.getItem(MODE_SAVE)==='puzzle'?'puzzle':'quiz';}catch{return 'quiz';}});
  const [game,setGame]=useState(()=>{try{return readClubGame(localStorage.getItem(SAVE)) || freshClubGame();}catch{return freshClubGame();}});
  const [sound,setSound]=useState(true), [started,setStarted]=useState(false), [speaking,setSpeaking]=useState(false);
  const [spokenAnswer,setSpokenAnswer]=useState<number|null>(null);
  const [modal,setModal]=useState<ClubModal>(null), [pendingLevel,setPendingLevel]=useState<ClubLevel>('discover');
  const [audioError,setAudioError]=useState(''), [storageError,setStorageError]=useState(false), [resetError,setResetError]=useState('');
  const heading=useRef<HTMLHeadingElement>(null), speechRun=useRef(0);
  const stationCount=CLUB_STATIONS.length;
  const riddle=clubRiddle(game), station=CLUB_STATIONS[Math.min(game.step,stationCount-1)], total=game.stars.reduce((a,b)=>a+b,0);
  const canSpeak=typeof window!=='undefined' && 'speechSynthesis' in window;
  function stopVoice(){speechRun.current++;if(canSpeak)window.speechSynthesis.cancel();setSpeaking(false);setSpokenAnswer(null);}
  function speakParts(parts:SpeechPart[],force=false){
    stopVoice();if((!sound&&!force)||!canSpeak)return;
    const run=speechRun.current;setAudioError('');setSpeaking(true);
    function play(index:number){
      if(run!==speechRun.current)return;
      if(index===parts.length){setSpeaking(false);setSpokenAnswer(null);return;}
      const part=parts[index], u=new SpeechSynthesisUtterance(part.text);u.lang='de-DE';u.rate=.86;
      const voices=window.speechSynthesis.getVoices();
      const voice=voices.find(v=>v.lang.startsWith('de')&&v.localService)||voices.find(v=>v.lang.startsWith('de'));
      if(voice)u.voice=voice;
      u.onstart=()=>{if(run===speechRun.current)setSpokenAnswer(part.answer??null);};
      u.onend=()=>play(index+1);
      u.onerror=e=>{if(run!==speechRun.current)return;setSpeaking(false);setSpokenAnswer(null);if(e.error!=='interrupted'&&e.error!=='canceled')setAudioError('Kein Ton? Versuche es mit dem Lautsprecher noch einmal.');};
      window.speechSynthesis.speak(u);
    }
    play(0);
  }
  const say=(text:string,force=false)=>speakParts([{text}],force);
  function readQuestion(force=false){speakParts([{text:riddle.context},{text:riddle.question},...riddle.answers.map((a,i)=>({text:'Bild '+(i+1)+': '+a.text+'.',answer:i})),{text:'Welches Bild passt? Tippe darauf.'}],force);}
  function act(action:ClubAction){setStarted(true);setGame(g=>updateClubGame(g,action));}
  function choose(index:number){
    act({type:'answer',index});
    if(index!==riddle.correct)say('Versuch es noch einmal. Tippe auf ein anderes Bild.');
  }
  function nextRiddle(){setStarted(true);setGame(g=>{const next=updateClubGame(g,{type:'next'});return next.phase==='map'?updateClubGame(next,{type:'start'}):next;});}
  function pause(){stopVoice();setAudioError('');setGame(g=>g.phase==='reveal'?updateClubGame(g,{type:'next'}):g.phase==='question'?{...g,phase:'map'}:g);setModal(null);}
  function restart(level:ClubLevel){stopVoice();setAudioError('');setGame(freshClubGame(level));setModal(null);setStarted(true);}
  function startNewChild(){
    stopVoice();setResetError('');
    let reset=false;try{reset=resetClubProgress(localStorage,crypto.randomUUID());}catch{}
    if(!reset){setResetError('Das Zurücksetzen hat nicht vollständig geklappt. Bitte versuche es noch einmal.');return;}
    setGame(freshClubGame());setMode('quiz');setPendingLevel('discover');setSound(true);setStarted(false);setAudioError('');setStorageError(false);setModal(null);
    try{const url=new URL(window.location.href);url.searchParams.delete('mode');window.history.replaceState(null,'',url);}catch{}
    window.scrollTo({top:0,behavior:'instant'});
    requestAnimationFrame(()=>heading.current?.focus({preventScroll:true}));
  }
  function changeLevel(level:ClubLevel){if(level===game.level)return;if(game.step>0||game.phase!=='map'){setPendingLevel(level);setModal('restart');}else setGame(freshClubGame(level));}
  function changeMode(next:ClubMode){stopVoice();setAudioError('');setMode(next);setModal(null);setStarted(true);try{const url=new URL(window.location.href);url.searchParams.set('mode',next);window.history.replaceState(null,'',url);}catch{}}
  useEffect(()=>{try{localStorage.setItem(MODE_SAVE,mode);}catch{}},[mode]);
  function toggleSound(){setSound(!sound);setAudioError('');if(sound)stopVoice();else {setStarted(true);say('Vorlesen ist an.',true);}}
  useLayoutEffect(()=>{try{localStorage.setItem(SAVE,JSON.stringify(game));setStorageError(false);}catch{setStorageError(true);}},[game]);
  useEffect(()=>{
    document.title='Biblebluff Kids Club · Dein Bibelabenteuer';
    const onHide=()=>{if(document.hidden)stopVoice();};document.addEventListener('visibilitychange',onHide);
    return()=>{speechRun.current++;if(canSpeak)window.speechSynthesis.cancel();document.removeEventListener('visibilitychange',onHide);};
  },[]);
  useEffect(()=>{
    heading.current?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});
    if(!started||modal||mode!=='quiz')return;
    if(game.phase==='question')readQuestion();
    else if(game.phase==='reveal')say('Richtig! '+riddle.explanation+' Professor Bluff erzählt: '+riddle.insight+' Tippe auf Weiter.');
    else if(game.phase==='finished')say('Geschafft! Du hast alle Geschichten entdeckt. Schau dir deine Karten an!');
  },[game.phase,game.step,mode]);
  useEffect(()=>{if(modal)stopVoice();},[modal]);
  useEffect(()=>{
    const onReset=(event:StorageEvent)=>{
      if(event.storageArea!==localStorage||event.key!==CLUB_STORAGE.reset||!event.newValue)return;
      stopVoice();const url=new URL(window.location.href);url.searchParams.delete('mode');window.location.replace(url.href);
    };
    window.addEventListener('storage',onReset);return()=>window.removeEventListener('storage',onReset);
  },[]);


  return <div class={'club club-mode-'+mode+' club-view-'+game.phase}>
    <header class="club-header">
      <div class="club-brand"><img src="/logo-mark.svg" alt=""/><span>Biblebluff<span class="club-brand-tag">KIDS <b>CLUB</b></span></span></div>
      <button class="club-menu-button" onClick={()=>setModal('menu')} aria-haspopup="dialog"><Icon name="menu"/>Menü</button>
    </header>
    {mode==='quiz'&&<main class="club-main">
      {game.phase!=='finished'&&<div class="club-progress"><span>Geschichte {game.step+1} von {stationCount}</span><div role="progressbar" aria-label="Gesammelte Karten" aria-valuenow={game.stars.length} aria-valuemin={0} aria-valuemax={stationCount}><span style={{width:(game.stars.length/stationCount*100)+'%'}}/></div></div>}

      {game.phase==='map'&&<section class="club-welcome" aria-label="Dein Abenteuer">
        <ClubModePicker mode={mode} onChange={changeMode}/><h1 ref={heading} tabIndex={-1}>{game.step===0?'Hallo, Bibelentdecker!':'Dein Abenteuer geht weiter!'}</h1>
        <p class="club-welcome-intro">Ich lese vor. Du tippst auf ein Bild.</p>
        <div class="club-welcome-scene"><ProfessorBluff mood="kind" motion="greet"/><div class="club-next-story"><ClubPicture motif={station.picture}/><h2>{station.title}</h2></div></div>
        <button class="club-primary club-start" onClick={()=>act({type:'start'})}><Icon name="play"/>{game.step===0?'Los geht’s!':'Weiterspielen'}</button>
        <p class="club-no-rush">Du hast Zeit. Ich helfe dir!</p>
        <div class="club-how"><span><Icon name="sound"/><b>Hör zu</b></span><span><Icon name="search"/><b>Tippe ein Bild an</b></span><span><Icon name="book"/><b>Sammle Karten</b></span></div>
        <button class="club-secondary" onClick={()=>setModal('album')}><Icon name="book"/>Meine Karten <span class="club-count">{game.stars.length}</span></button>
      </section>}

      {game.phase==='question'&&<section class="club-play" aria-label="Dein Bibelrätsel">
        <h1 ref={heading} tabIndex={-1}>{riddle.question}</h1>
        <div class="club-listen"><ProfessorBluff mood="kind" motion={game.wrong.length?'encourage':'guide'}/><button class="club-audio" disabled={!canSpeak} onClick={()=>{setStarted(true);if(speaking)stopVoice();else readQuestion(true);}}><Icon name={speaking?'stop':'sound'}/>{speaking?'Stopp':'Anhören'}</button></div>
        <p class="club-instruction">Tippe auf das passende Bild.</p>
        <div class="club-answer-grid">{riddle.answers.map((answer,i)=><button key={i} class={'club-answer answer-'+i+(game.wrong.includes(i)?' is-wrong':'')+(spokenAnswer===i?' is-speaking':'')} disabled={game.wrong.includes(i)} onClick={()=>choose(i)} aria-label={'Bild '+(i+1)+': '+answer.text}><span class="club-answer-number" aria-hidden="true">{game.wrong.includes(i)?<Icon name="close"/>:i+1}</span><span class="club-answer-art"><ClubPicture motif={answer.picture}/></span><b>{answer.text}</b></button>)}</div>
        {game.wrong.length>0&&<p class="club-encouragement" role="status">Versuch’s noch mal. Du schaffst das!</p>}
        <div class="club-question-actions"><button class="club-secondary club-hint-button" onClick={()=>{act({type:'hint'});say(riddle.hint);}} aria-expanded={game.hinted} aria-controls="club-hint"><Icon name="search"/>Hilf mir!</button></div>
        {game.hinted&&<p id="club-hint" class="club-hint" role="status">{riddle.hint}</p>}
        <details class="club-story"><summary>Geschichte lesen</summary><p>{riddle.context}</p></details>
      </section>}

      {game.phase==='reveal'&&<section class="club-result" aria-label="Rätsel gelöst">
        <div class="club-result-heading"><span class="club-result-check"><Icon name="check"/>Richtig!</span><Stars count={game.stars[game.step]}/></div>
        <div class="club-correct-art"><ClubPicture motif={riddle.answers[riddle.correct].picture}/></div>
        <h1 ref={heading} tabIndex={-1}>{riddle.answers[riddle.correct].text}</h1>
        <p class="club-explanation">{riddle.explanation}</p>
        <p class="club-card-earned"><Icon name="book"/>Eine neue Karte für dich!</p>
        <div class="club-next-bar"><button class="club-primary" onClick={nextRiddle}>{game.step===stationCount-1?'Geschafft!':'Weiter'}</button></div>
        <details class="club-more"><summary><ProfessorBluff mood="kind" motion="guide"/><span>Professor erzählt mehr</span></summary><p>{riddle.insight}</p><p class="club-reference">In der Bibel: {riddle.reference}</p></details>
        <button class="club-secondary" disabled={!canSpeak} onClick={()=>{if(speaking)stopVoice();else say(riddle.explanation+' '+riddle.insight,true);}}><Icon name={speaking?'stop':'sound'}/>{speaking?'Stopp':'Noch mal hören'}</button>
      </section>}

      {game.phase==='finished'&&<section class="club-finish"><div class="club-finish-sparks" aria-hidden="true">✦ ★ ✦</div><h1 ref={heading} tabIndex={-1}>Geschafft!</h1><div class="club-finish-professor"><ProfessorBluff mood="victory" motion="celebrate"/></div><p>Du hast alle {stationCount} Karten gesammelt!</p><div class="club-finish-cards">{CLUB_STATIONS.map(s=><div key={s.id}><ClubPicture motif={s.picture}/></div>)}</div><button class="club-primary" onClick={()=>setModal('album')}><Icon name="book"/>Meine Karten</button><button class="club-secondary" onClick={()=>{setPendingLevel(game.level);setModal('restart');}}><Icon name="play"/>Nochmal spielen</button></section>}
      {audioError&&<p class="club-notice" role="status">{audioError}</p>}
      {!canSpeak&&<p class="club-notice">Vorlesen ist hier leider nicht möglich. Bitte jemanden, dir vorzulesen.</p>}
      {storageError&&<p class="club-notice" role="status">Dein Spielstand kann gerade nicht gespeichert werden. Lass die Seite geöffnet.</p>}
    </main>}
    {mode==='puzzle'&&<KidsClubPuzzle modePicker={<ClubModePicker mode={mode} onChange={changeMode}/>} say={say} stopVoice={stopVoice} speaking={speaking} canSpeak={canSpeak}/>}
    {mode==='puzzle'&&audioError&&<p class="club-notice" role="status">{audioError}</p>}
    {mode==='quiz'&&game.phase==='map'&&<footer class="club-footer"><a href="/">Biblebluff</a><a href="/impressum">Impressum</a><a href="/datenschutz">Datenschutz</a></footer>}

    {modal==='menu'&&<ClubDialog title="Dein Club" onClose={()=>setModal(null)}>
      <ClubModePicker mode={mode} onChange={changeMode}/><div class="club-menu-list">{mode==='quiz'&&<button class="club-secondary" onClick={()=>setModal('album')}><Icon name="book"/>Meine Karten <b>{game.stars.length} / {stationCount}</b></button>}<button class="club-secondary" onClick={()=>setModal('help')}><Icon name="help"/>So geht’s</button><button class="club-secondary" disabled={!canSpeak} aria-pressed={sound} onClick={toggleSound}><Icon name={sound?'sound':'mute'}/>{sound?'Vorlesen: an':'Vorlesen: aus'}</button>{mode==='quiz'&&(game.phase==='question'||game.phase==='reveal')&&<button class="club-secondary" onClick={pause}><Icon name="home"/>Pause machen</button>}</div>
      <button class="club-secondary club-new-child" onClick={()=>{setResetError('');setModal('reset-all');}}><Icon name="play"/>Für ein neues Kind starten</button>
      {mode==='quiz'&&<details class="club-settings"><summary>Rätsel auswählen</summary><fieldset class="club-level"><legend>Wie möchtest du spielen?</legend><button class={game.level==='discover'?'is-selected':''} onClick={()=>changeLevel('discover')} aria-pressed={game.level==='discover'}><Icon name="search"/><b>Einfach</b><span>Für den Anfang · ab 6 Jahren</span></button><button class={game.level==='detective'?'is-selected':''} onClick={()=>changeLevel('detective')} aria-pressed={game.level==='detective'}><Icon name="star"/><b>Knifflig</b><span>Wenn du schon viel weißt</span></button></fieldset></details>}
      {mode==='quiz'&&<p class="club-menu-score"><Icon name="star"/>{total} Sterne gesammelt</p>}<button class="club-primary" onClick={()=>setModal(null)}>Weiterspielen</button><nav class="club-menu-links" aria-label="Weitere Seiten"><a href="/">Biblebluff</a><a href="/impressum">Impressum</a><a href="/datenschutz">Datenschutz</a></nav>
    </ClubDialog>}
    {modal==='album'&&<ClubDialog title="Meine Karten" onClose={()=>setModal(null)}><p>Du hast {game.stars.length} von {stationCount} Karten gesammelt.</p><div class="club-album">{CLUB_STATIONS.map((s,i)=><article key={s.id} class={i<game.stars.length?'is-collected':'is-uncollected'}>{i<game.stars.length?<ClubPicture motif={s.picture}/>:<span class="club-card-mystery" aria-hidden="true">?</span>}<h3>{i<game.stars.length?s.sticker:'Noch versteckt'}</h3>{i<game.stars.length&&<Stars count={game.stars[i]}/>}</article>)}</div><button class="club-primary" onClick={()=>setModal(null)}>Weiterspielen</button></ClubDialog>}
    {modal==='help'&&mode==='quiz'&&<ClubDialog title="So geht’s" onClose={()=>setModal(null)}><ol class="club-help-list"><li><Icon name="sound"/><span><b>Hör zu.</b> Ich lese dir alles vor.</span></li><li><Icon name="search"/><span><b>Tippe auf ein Bild.</b> Welches passt zur Frage?</span></li><li><Icon name="book"/><span><b>Sammle deine Karte!</b> Dann geht’s weiter.</span></li></ol><p>Du weißt nicht weiter? Tippe auf <b>„Hilf mir!“</b>. Du darfst es immer noch einmal versuchen.</p><button class="club-secondary" disabled={!canSpeak} onClick={()=>say('So geht’s. Hör zu. Ich lese dir alles vor. Tippe auf das Bild, das zur Frage passt. Du weißt nicht weiter? Tippe auf Hilf mir. Du darfst es immer noch einmal versuchen. Dann sammelst du deine Karte. Mit Weiter kommt das nächste Rätsel.',true)}><Icon name="sound"/>Anhören</button><button class="club-primary" onClick={()=>setModal(null)}>Alles klar!</button><details class="club-settings"><summary>Für Begleitpersonen</summary><p>Vorlesen startet nach „Los geht’s!“ automatisch. Die Stimme hängt vom Gerät ab. Der Spielstand bleibt auf diesem Gerät gespeichert.</p><p>Beim ersten Versuch gibt es drei Sterne. Ein Tipp oder ein weiterer Versuch kostet einen Stern. Eine Karte und mindestens einen Stern gibt es immer.</p></details></ClubDialog>}
    {modal==='help'&&mode==='puzzle'&&<ClubDialog title="So puzzelst du" onClose={()=>setModal(null)}><ol class="club-help-list"><li><Icon name="puzzle"/><span><b>Wähle ein Bild.</b> Du kannst mit 4, 6 oder 12 Teilen spielen.</span></li><li><Icon name="search"/><span><b>Tippe ein Teil an.</b> Tippe dann auf seinen Platz im Bild. Du kannst es auch dorthin ziehen.</span></li><li><Icon name="check"/><span><b>Setze das Bild zusammen!</b> Ein passendes Teil bleibt liegen.</span></li></ol><p>"Bild ansehen" zeigt dir die Vorlage. Mit "Hilf mir!" setze ich ein Teil für dich ein. Du hast alle Zeit der Welt.</p><button class="club-secondary" onClick={()=>say('Wähle ein Bild. Tippe unten ein Teil an. Tippe dann auf seinen Platz im Bild. Du kannst es auch ziehen. Bild ansehen zeigt dir die Vorlage. Mit Hilf mir setze ich ein Teil für dich ein.',true)} disabled={!canSpeak}><Icon name="sound"/>Anhören</button><button class="club-primary" onClick={()=>setModal(null)}>Alles klar!</button></ClubDialog>}
    {modal==='reset-all'&&<ClubDialog title="Ganz von vorne starten?" onClose={()=>setModal(null)}><p>Für das nächste Kind beginnt alles wieder bei null.</p><ul class="club-reset-list"><li>Alle Rätsel, Sterne und Sammelkarten werden zurückgesetzt.</li><li>Alle Puzzle-Fortschritte werden gelöscht – bei 4, 6 und 12 Teilen.</li></ul><p>Das gilt für den Kids Club auf diesem Gerät. Die bisherigen Fortschritte können danach nicht wiederhergestellt werden.</p>{resetError&&<p class="club-notice" role="alert">{resetError}</p>}<div class="club-dialog-actions"><button class="club-primary" onClick={()=>setModal(null)}>Weiterspielen</button><button class="club-secondary club-reset-confirm" onClick={startNewChild}>Ja, alles zurücksetzen</button></div></ClubDialog>}
    {modal==='restart'&&<ClubDialog title="Neu anfangen?" onClose={()=>setModal(null)}><p>Du beginnst wieder beim ersten Rätsel und sammelst deine Karten neu.</p><fieldset class="club-level"><legend>Wähle dein Spiel</legend><button class={pendingLevel==='discover'?'is-selected':''} aria-pressed={pendingLevel==='discover'} onClick={()=>setPendingLevel('discover')}><Icon name="search"/><b>Einfach</b></button><button class={pendingLevel==='detective'?'is-selected':''} aria-pressed={pendingLevel==='detective'} onClick={()=>setPendingLevel('detective')}><Icon name="star"/><b>Knifflig</b></button></fieldset><div class="club-dialog-actions"><button class="club-primary" onClick={()=>setModal(null)}>Hier weiterspielen</button><button class="club-secondary" onClick={()=>restart(pendingLevel)}>Neu anfangen</button></div></ClubDialog>}
  </div>;
}
