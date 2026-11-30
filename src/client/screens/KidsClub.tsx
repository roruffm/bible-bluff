import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { CLUB_STATIONS, clubRiddle, freshClubGame, readClubGame, updateClubGame, type ClubAction, type ClubLevel } from '../../shared/kids-club';
import { ClubPicture } from '../components/ClubPicture';
import { ProfessorBluff } from '../components/ProfessorBluff';
import '../components/professor-bluff.css';
import './kids-club.css';

const SAVE='biblebluff:kids-club:v1';
type SpeechPart = {text:string;answer?:number};
type ClubModal = 'menu'|'album'|'help'|'restart'|null;
function Icon({name}:{name:'sound'|'mute'|'book'|'home'|'help'|'play'|'check'|'close'|'star'|'search'|'menu'|'stop'}) {
  const paths={sound:'M4 9h4l5-4v14l-5-4H4z M17 8q5 4 0 8 M20 5q8 7 0 14',mute:'M4 9h4l5-4v14l-5-4H4z M17 9l5 6m0-6-5 6',book:'M12 6q-5-4-10-1v15q5-3 10 0 5-3 10 0V5q-5-3-10 1z M12 6v14',home:'M3 11l9-8 9 8 M6 9v12h12V9 M10 21v-7h4v7',help:'M9 8a3 3 0 1 1 5 2q-2 1-2 4 M12 18h.01',play:'M8 4l13 8L8 20z',check:'M5 12l5 5L20 6',close:'M6 6l12 12M18 6 6 18',star:'m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',search:'M16 16l6 6 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',menu:'M4 6h16M4 12h16M4 18h16',stop:'M6 6h12v12H6z'};
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>;
}
function Stars({count=3}:{count?:number}) {return <span class="club-stars" aria-label={count+' von 3 Sternen'}>{[0,1,2].map(i=><span key={i} class={i<count?'is-earned':''}><Icon name="star"/></span>)}</span>;}
function ClubDialog({title,onClose,children}:{title:string;onClose:()=>void;children:ComponentChildren}) {
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{dialog.current?.showModal();return()=>dialog.current?.close();},[]);
  return <dialog class="club-dialog" ref={dialog} aria-labelledby="club-dialog-title" onCancel={onClose} onClick={e=>{if(e.target===e.currentTarget)onClose();}}><div class="club-dialog-head"><h2 id="club-dialog-title">{title}</h2><button class="club-icon" onClick={onClose} aria-label="Schließen"><Icon name="close"/></button></div>{children}</dialog>;
}

export function KidsClubPage() {
  const [game,setGame]=useState(()=>{try{return readClubGame(localStorage.getItem(SAVE)) || freshClubGame();}catch{return freshClubGame();}});
  const [sound,setSound]=useState(true), [started,setStarted]=useState(false), [speaking,setSpeaking]=useState(false);
  const [spokenAnswer,setSpokenAnswer]=useState<number|null>(null);
  const [modal,setModal]=useState<ClubModal>(null), [pendingLevel,setPendingLevel]=useState<ClubLevel>('discover');
  const [audioError,setAudioError]=useState(''), [storageError,setStorageError]=useState(false);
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
  function changeLevel(level:ClubLevel){if(level===game.level)return;if(game.step>0||game.phase!=='map'){setPendingLevel(level);setModal('restart');}else setGame(freshClubGame(level));}
  function toggleSound(){setSound(!sound);setAudioError('');if(sound)stopVoice();else {setStarted(true);say('Vorlesen ist an.',true);}}
  useLayoutEffect(()=>{try{localStorage.setItem(SAVE,JSON.stringify(game));setStorageError(false);}catch{setStorageError(true);}},[game]);
  useEffect(()=>{
    document.title='Biblebluff Kids Club · Dein Bibelabenteuer';
    const onHide=()=>{if(document.hidden)stopVoice();};document.addEventListener('visibilitychange',onHide);
    return()=>{speechRun.current++;if(canSpeak)window.speechSynthesis.cancel();document.removeEventListener('visibilitychange',onHide);};
  },[]);
  useEffect(()=>{
    heading.current?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});
    if(!started||modal)return;
    if(game.phase==='question')readQuestion();
    else if(game.phase==='reveal')say('Richtig! '+riddle.explanation+' Professor Bluff erzählt: '+riddle.insight+' Tippe auf Weiter.');
    else if(game.phase==='finished')say('Geschafft! Du hast alle Geschichten entdeckt. Schau dir deine Karten an!');
  },[game.phase,game.step]);
  useEffect(()=>{if(modal)stopVoice();},[modal]);

  return <div class={'club club-view-'+game.phase}>
    <header class="club-header">
      <div class="club-brand"><img src="/logo-mark.svg" alt=""/><span>Biblebluff<span class="club-brand-tag">KIDS <b>CLUB</b></span></span></div>
      <button class="club-menu-button" onClick={()=>setModal('menu')} aria-haspopup="dialog"><Icon name="menu"/>Menü</button>
    </header>
    <main class="club-main">
      {game.phase!=='finished'&&<div class="club-progress"><span>Geschichte {game.step+1} von {stationCount}</span><div role="progressbar" aria-label="Gesammelte Karten" aria-valuenow={game.stars.length} aria-valuemin={0} aria-valuemax={stationCount}><span style={{width:(game.stars.length/stationCount*100)+'%'}}/></div></div>}

      {game.phase==='map'&&<section class="club-welcome" aria-label="Dein Abenteuer">
        <h1 ref={heading} tabIndex={-1}>{game.step===0?'Hallo, Bibelentdecker!':'Dein Abenteuer geht weiter!'}</h1>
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
    </main>
    {game.phase==='map'&&<footer class="club-footer"><a href="/">Biblebluff</a><a href="/impressum">Impressum</a><a href="/datenschutz">Datenschutz</a></footer>}

    {modal==='menu'&&<ClubDialog title="Dein Club" onClose={()=>setModal(null)}>
      <div class="club-menu-list"><button class="club-secondary" onClick={()=>setModal('album')}><Icon name="book"/>Meine Karten <b>{game.stars.length} / {stationCount}</b></button><button class="club-secondary" onClick={()=>setModal('help')}><Icon name="help"/>So geht’s</button><button class="club-secondary" disabled={!canSpeak} aria-pressed={sound} onClick={toggleSound}><Icon name={sound?'sound':'mute'}/>{sound?'Vorlesen: an':'Vorlesen: aus'}</button>{(game.phase==='question'||game.phase==='reveal')&&<button class="club-secondary" onClick={pause}><Icon name="home"/>Pause machen</button>}</div>
      <details class="club-settings"><summary>Spiel auswählen</summary><fieldset class="club-level"><legend>Wie möchtest du spielen?</legend><button class={game.level==='discover'?'is-selected':''} onClick={()=>changeLevel('discover')} aria-pressed={game.level==='discover'}><Icon name="search"/><b>Einfach</b><span>Für den Anfang · ab 6 Jahren</span></button><button class={game.level==='detective'?'is-selected':''} onClick={()=>changeLevel('detective')} aria-pressed={game.level==='detective'}><Icon name="star"/><b>Knifflig</b><span>Wenn du schon viel weißt</span></button></fieldset></details>
      <p class="club-menu-score"><Icon name="star"/>{total} Sterne gesammelt</p><button class="club-primary" onClick={()=>setModal(null)}>Weiterspielen</button><nav class="club-menu-links" aria-label="Weitere Seiten"><a href="/">Biblebluff</a><a href="/impressum">Impressum</a><a href="/datenschutz">Datenschutz</a></nav>
    </ClubDialog>}
    {modal==='album'&&<ClubDialog title="Meine Karten" onClose={()=>setModal(null)}><p>Du hast {game.stars.length} von {stationCount} Karten gesammelt.</p><div class="club-album">{CLUB_STATIONS.map((s,i)=><article key={s.id} class={i<game.stars.length?'is-collected':'is-uncollected'}>{i<game.stars.length?<ClubPicture motif={s.picture}/>:<span class="club-card-mystery" aria-hidden="true">?</span>}<h3>{i<game.stars.length?s.sticker:'Noch versteckt'}</h3>{i<game.stars.length&&<Stars count={game.stars[i]}/>}</article>)}</div><button class="club-primary" onClick={()=>setModal(null)}>Weiterspielen</button></ClubDialog>}
    {modal==='help'&&<ClubDialog title="So geht’s" onClose={()=>setModal(null)}><ol class="club-help-list"><li><Icon name="sound"/><span><b>Hör zu.</b> Ich lese dir alles vor.</span></li><li><Icon name="search"/><span><b>Tippe auf ein Bild.</b> Welches passt zur Frage?</span></li><li><Icon name="book"/><span><b>Sammle deine Karte!</b> Dann geht’s weiter.</span></li></ol><p>Du weißt nicht weiter? Tippe auf <b>„Hilf mir!“</b>. Du darfst es immer noch einmal versuchen.</p><button class="club-secondary" disabled={!canSpeak} onClick={()=>say('So geht’s. Hör zu. Ich lese dir alles vor. Tippe auf das Bild, das zur Frage passt. Du weißt nicht weiter? Tippe auf Hilf mir. Du darfst es immer noch einmal versuchen. Dann sammelst du deine Karte. Mit Weiter kommt das nächste Rätsel.',true)}><Icon name="sound"/>Anhören</button><button class="club-primary" onClick={()=>setModal(null)}>Alles klar!</button><details class="club-settings"><summary>Für Begleitpersonen</summary><p>Vorlesen startet nach „Los geht’s!“ automatisch. Die Stimme hängt vom Gerät ab. Der Spielstand bleibt auf diesem Gerät gespeichert.</p><p>Beim ersten Versuch gibt es drei Sterne. Ein Tipp oder ein weiterer Versuch kostet einen Stern. Eine Karte und mindestens einen Stern gibt es immer.</p></details></ClubDialog>}
    {modal==='restart'&&<ClubDialog title="Neu anfangen?" onClose={()=>setModal(null)}><p>Du beginnst wieder beim ersten Rätsel und sammelst deine Karten neu.</p><fieldset class="club-level"><legend>Wähle dein Spiel</legend><button class={pendingLevel==='discover'?'is-selected':''} aria-pressed={pendingLevel==='discover'} onClick={()=>setPendingLevel('discover')}><Icon name="search"/><b>Einfach</b></button><button class={pendingLevel==='detective'?'is-selected':''} aria-pressed={pendingLevel==='detective'} onClick={()=>setPendingLevel('detective')}><Icon name="star"/><b>Knifflig</b></button></fieldset><div class="club-dialog-actions"><button class="club-primary" onClick={()=>setModal(null)}>Hier weiterspielen</button><button class="club-secondary" onClick={()=>restart(pendingLevel)}>Neu anfangen</button></div></ClubDialog>}
  </div>;
}
