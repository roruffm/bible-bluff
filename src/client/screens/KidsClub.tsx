import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { CLUB_STATIONS, CLUB_MAP_SIZE, clubMapStations, clubRiddle, freshClubGame, readClubGame, updateClubGame, type ClubAction, type ClubLevel } from '../../shared/kids-club';
import { ClubPicture } from '../components/ClubPicture';
import { ProfessorBluff } from '../components/ProfessorBluff';
import '../components/professor-bluff.css';
import './kids-club.css';

const SAVE='biblebluff:kids-club:v1';
const MAP_TITLES=['Wunder entdecken','Mit Jesus unterwegs'];
const POSITIONS=[[15,69],[35,53],[24,23],[53,17],[77,35],[82,72]];
function Icon({name}:{name:'sound'|'mute'|'book'|'home'|'help'|'play'|'check'|'close'|'star'|'search'}) {
  const paths={sound:'M4 9h4l5-4v14l-5-4H4z M17 8q5 4 0 8 M20 5q8 7 0 14',mute:'M4 9h4l5-4v14l-5-4H4z M17 9l5 6m0-6-5 6',book:'M12 6q-5-4-10-1v15q5-3 10 0 5-3 10 0V5q-5-3-10 1z M12 6v14',home:'M3 11l9-8 9 8 M6 9v12h12V9 M10 21v-7h4v7',help:'M9 8a3 3 0 1 1 5 2q-2 1-2 4 M12 18h.01',play:'M8 4l13 8L8 20z',check:'M5 12l5 5L20 6',close:'M6 6l12 12M18 6 6 18',star:'m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',search:'M16 16l6 6 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0'};
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>;
}
function Stars({count=3}:{count?:number}) {return <span class="club-stars" aria-label={`${count} von 3 Sternen`}>{[0,1,2].map(i=><span key={i} class={i<count?'is-earned':''}><Icon name="star"/></span>)}</span>;}
function ClubDialog({title,onClose,children}:{title:string;onClose:()=>void;children:ComponentChildren}) {
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{dialog.current?.showModal();return()=>dialog.current?.close();},[]);
  return <dialog class="club-dialog" ref={dialog} aria-labelledby="club-dialog-title" onCancel={onClose} onClick={e=>{if(e.target===e.currentTarget)onClose();}}><div class="club-dialog-head"><h2 id="club-dialog-title">{title}</h2><button class="club-icon" onClick={onClose} aria-label="Schließen"><Icon name="close"/></button></div>{children}</dialog>;
}

export function KidsClubPage() {
  const [game,setGame]=useState(()=>{try{return readClubGame(localStorage.getItem(SAVE)) || freshClubGame();}catch{return freshClubGame();}});
  const [sound,setSound]=useState(true), [started,setStarted]=useState(false), [speaking,setSpeaking]=useState(false);
  const [modal,setModal]=useState<'album'|'help'|'restart'|null>(null), [pendingLevel,setPendingLevel]=useState<ClubLevel>('discover');
  const [audioError,setAudioError]=useState(''), [storageError,setStorageError]=useState(false);
  const heading=useRef<HTMLHeadingElement>(null);
  const stationCount=CLUB_STATIONS.length, mapEntries=clubMapStations(game.step);
  const mapPage=Math.floor(Math.min(game.step,stationCount-1)/CLUB_MAP_SIZE);
  const riddle=clubRiddle(game), station=CLUB_STATIONS[Math.min(game.step,stationCount-1)], total=game.stars.reduce((a,b)=>a+b,0);
  const canSpeak=typeof window!=='undefined' && 'speechSynthesis' in window;
  function stopVoice(){if(canSpeak)window.speechSynthesis.cancel();setSpeaking(false);}
  function say(text:string,force=false){
    stopVoice(); if((!sound&&!force)||!canSpeak)return;
    setAudioError('');
    const u=new SpeechSynthesisUtterance(text);u.lang='de-DE';u.rate=.88;
    const voice=window.speechSynthesis.getVoices().find(v=>v.lang.startsWith('de')&&v.localService) || window.speechSynthesis.getVoices().find(v=>v.lang.startsWith('de'));
    if(voice)u.voice=voice;
    u.onstart=()=>setSpeaking(true);u.onend=()=>setSpeaking(false);
    u.onerror=e=>{setSpeaking(false);if(e.error!=='interrupted'&&e.error!=='canceled')setAudioError('Das Vorlesen klappt gerade nicht. Du kannst die Bilder und Texte weiter benutzen.');};
    window.speechSynthesis.speak(u);
  }
  const questionVoice=()=>`${riddle.question} Professor Bluff erzählt: ${riddle.context} ${riddle.answers.map((a,i)=>`Antwort ${i+1}: ${a.text}.`).join(' ')} Tippe auf deine Antwort. Mit der Lupe bekommst du einen Tipp.`;
  function act(action:ClubAction){setStarted(true);setGame(g=>updateClubGame(g,action));}
  function choose(index:number){
    if(index===riddle.correct){act({type:'answer',index});}
    else {act({type:'answer',index});say('Noch nicht ganz. Du darfst es noch einmal versuchen. Brauchst du einen Tipp? Tippe auf die Lupe.');}
  }
  function restart(level:ClubLevel){stopVoice();setGame(freshClubGame(level));setModal(null);setStarted(true);say('Ein neues Abenteuer wartet auf dich. Tippe auf Los geht’s!');}
  function changeLevel(level:ClubLevel){if(level===game.level)return;if(game.step>0||game.phase!=='map'){setPendingLevel(level);setModal('restart');}else setGame(freshClubGame(level));}
  useLayoutEffect(()=>{try{localStorage.setItem(SAVE,JSON.stringify(game));setStorageError(false);}catch{setStorageError(true);}},[game]);
  useEffect(()=>{
    document.title='Biblebluff Kids Club · Dein Bibelabenteuer';
    const onHide=()=>{if(document.hidden)stopVoice();};
    document.addEventListener('visibilitychange',onHide);
    return()=>{if(canSpeak)window.speechSynthesis.cancel();document.removeEventListener('visibilitychange',onHide);};
  },[]);
  useEffect(()=>{
    if(!started||modal)return;
    if(game.phase==='question')say(questionVoice());
    else if(game.phase==='reveal')say(`Richtig! ${riddle.explanation} Professor Bluff sagt: ${riddle.insight} Tippe auf Weiter zur Karte.`);
    else if(game.phase==='finished')say(`Geschafft! Du hast ${stationCount} Geschichten entdeckt und ${total} Sterne gesammelt. Deine Karten warten im Sammelalbum.`);
    else if(game.step>0)say(`Weiter geht es mit Rätsel ${game.step+1}: ${station.title}. Tippe auf Nächstes Rätsel.`);
    heading.current?.focus({preventScroll:true});
    window.scrollTo({top:0,behavior:'instant'});
  },[game.phase,game.step,started]);
  useEffect(()=>{if(modal)stopVoice();},[modal]);

  return <div class={`club club-view-${game.phase}`}>
    <header class="club-header">
      <a class="club-brand" href="/kids-club/" aria-label="Biblebluff Kids Club, Startseite"><img src="/logo-mark.svg" alt=""/><span>Biblebluff<span class="club-brand-tag">KIDS <b>CLUB</b><i>✦</i></span></span></a>
      <nav class="club-tools" aria-label="Dein Club">
        <span class="club-star-total"><Icon name="star"/><strong>{total}</strong><span>Sterne</span></span>
        <button class="club-tool" aria-label={`Sammelalbum, ${game.stars.length} von ${stationCount} Karten`} onClick={()=>setModal('album')}><Icon name="book"/><span>Sammelalbum</span><b class="club-count">{game.stars.length}</b></button>
        <button class="club-icon" aria-label={sound?'Vorlesen ausschalten':'Vorlesen einschalten'} aria-pressed={sound} disabled={!canSpeak} onClick={()=>{setSound(!sound);setAudioError('');if(sound)stopVoice();else {setStarted(true);say('Vorlesen ist eingeschaltet.',true);}}}><Icon name={sound?'sound':'mute'}/></button>
        <button class="club-icon" aria-label="So spielst du" onClick={()=>setModal('help')}><Icon name="help"/></button>
      </nav>
    </header>

    <main class="club-main">
      {game.phase==='map' && <>
        <div class="club-map-heading"><div><p class="club-eyebrow"><span/> DEIN BIBELABENTEUER</p><h1 ref={heading} tabIndex={-1}>Die Bibel <em>entdecken.</em></h1><p>{stationCount} Bibelrätsel. Ein neugieriger Professor. Und du mittendrin!</p></div>
          <fieldset class="club-level"><legend>Wie möchtest du spielen?</legend><button class={game.level==='discover'?'is-selected':''} onClick={()=>changeLevel('discover')} aria-pressed={game.level==='discover'}><span>🔎</span><b>Ich entdecke</b><small>Einfacher · ca. 6–8 Jahre</small></button><button class={game.level==='detective'?'is-selected':''} onClick={()=>changeLevel('detective')} aria-pressed={game.level==='detective'}><span>✦</span><b>Ich kenne mich aus</b><small>Kniffliger · ca. 9–11 Jahre</small></button></fieldset>
        </div>
        <div class="club-expedition">
          <section class="club-map" aria-label={`Deine Abenteuerkarte, Seite ${mapPage+1} von ${Math.ceil(stationCount/CLUB_MAP_SIZE)}`}>
            <div class="club-map-caption"><span>✦</span> Seite {mapPage+1}: {MAP_TITLES[mapPage]} <span class="club-map-pages">{game.step} / {stationCount} geschafft</span></div>
            <svg class="club-map-land" viewBox="0 0 900 540" preserveAspectRatio="none" aria-hidden="true"><path d="M-40 355Q85 262 140 350T332 299 252 154 470 115 684 224 740 390 947 424" fill="none" stroke="#63bcbc" stroke-width="116" stroke-linecap="round" opacity=".4"/><path d="M135 373Q135 285 315 286T216 124 477 92 693 189 738 389" fill="none" stroke="#edf8df" stroke-width="77" stroke-linecap="round"/><path d="M135 373Q135 285 315 286T216 124 477 92 693 189 738 389" fill="none" stroke="#8aada4" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/></svg>
            <div class="club-compass" aria-hidden="true"><span>N</span>✧</div><span class="club-map-wave wave-one" aria-hidden="true">〰</span><span class="club-map-wave wave-two" aria-hidden="true">〰</span><span class="club-map-wave wave-three" aria-hidden="true">〰</span>
            {mapEntries.map(({station:s,index:i},position)=><button key={s.id} class={`club-stop ${i<game.step?'is-done':i===game.step?'is-current':'is-locked'}`} style={{left:`${POSITIONS[position][0]}%`,top:`${POSITIONS[position][1]}%`}} disabled={i!==game.step} onClick={()=>act({type:'start'})} aria-label={`${i+1}. ${s.title}${i<game.step?', abgeschlossen':i>game.step?', später erreichbar':', jetzt spielen'}`}><span class="club-stop-art"><ClubPicture motif={s.picture}/><b class="club-stop-number">{i<game.step?<Icon name="check"/>:i+1}</b></span><span class="club-stop-title">{s.title}</span>{i<game.step?<Stars count={game.stars[i]}/>:i===game.step?<small>DU BIST HIER</small>:null}</button>)}
            <div class="club-map-foot"><span>✧</span> Jedes gelöste Rätsel bringt ein Stück der Karte zurück.</div>
          </section>
          <aside class="club-mission">
            <span class="club-mission-label">PROFESSOR BLUFF WARTET AUF DICH</span>
            <div class="club-professor-welcome"><div class="club-speech"><b>Pssst …</b> Meine Sternenkarte ist weg! Hilfst du mir suchen?</div><ProfessorBluff mood="kind" motion="greet"/></div>
            <div class="club-mission-copy"><p class="club-eyebrow">RÄTSEL {game.step+1} VON {stationCount}</p><h2>{station.title}</h2><p>Ich erzähle dir etwas zur Geschichte. Hör gut zu und tippe auf deine Antwort!</p><button class="club-primary" onClick={()=>act({type:'start'})}><Icon name="play"/>{game.step===0?'Los geht’s!':'Nächstes Rätsel'}</button><span class="club-no-rush">Ohne Zeitdruck · In deinem Tempo</span></div>
          </aside>
        </div>
      </>}

      {(game.phase==='question'||game.phase==='reveal') && <section class="club-play" aria-label="Dein Bibelrätsel">
        <div class="club-play-top"><button class="club-text-button" onClick={()=>{stopVoice();setGame(g=>g.phase==='reveal'?updateClubGame(g,{type:'next'}):{...g,phase:'map'});}}><Icon name="home"/>Zur Karte</button><div class="club-steps" aria-label={`Rätsel ${game.step+1} von ${stationCount}`}>{mapEntries.map(({station:s,index:i})=><span key={s.id} class={i<game.step?'is-done':i===game.step?'is-current':''}>{i<game.step?'✓':i+1}</span>)}</div><span class="club-level-badge">{game.level==='discover'?'Entdecker':'Bibelprofi'}</span></div>
        {game.phase==='question'?<>
          <p class="club-eyebrow">RÄTSEL {game.step+1} · {station.title.toUpperCase()}</p><h1 ref={heading} tabIndex={-1}>{riddle.question}</h1>
          <div class="club-professor-tip"><ProfessorBluff mood="kind" motion={game.wrong.length?'encourage':'guide'}/><div><span>PROFESSOR BLUFF ERZÄHLT …</span><p>„{riddle.context}“</p></div></div>
          <div class="club-answer-grid">{riddle.answers.map((answer,i)=><button key={i} class={`club-answer answer-${i}${game.wrong.includes(i)?' is-wrong':''}`} disabled={game.wrong.includes(i)} onClick={()=>choose(i)}><span class="club-answer-number"><i>{['●','▲','■'][i]}</i>{i+1}</span><span class="club-answer-art">{answer.picture?<ClubPicture motif={answer.picture}/>:<span class="club-symbol">{answer.symbol==='Gebet'?'🙏':answer.symbol==='Engel'?'✦':answer.symbol}</span>}</span><b>{answer.text}</b>{game.wrong.includes(i)&&<small>Noch einmal überlegen</small>}</button>)}</div>
          <div class="club-question-actions"><button class="club-secondary" disabled={!canSpeak} onClick={()=>{setStarted(true);say(questionVoice(),true);}}><Icon name="sound"/>{speaking?'Noch einmal hören':'Frage anhören'}</button><button class="club-secondary club-hint-button" onClick={()=>{act({type:'hint'});say(riddle.hint);}} aria-expanded={game.hinted} aria-controls="club-hint"><Icon name="search"/>Ein Tipp, bitte!</button></div>
          {game.hinted&&<p id="club-hint" class="club-hint" role="status"><Icon name="search"/>{riddle.hint}</p>}
          {game.wrong.length>0&&<p class="club-encouragement" role="status">Noch nicht ganz. Du kannst eine andere Antwort ausprobieren!</p>}
        </>:<>
          <div class="club-result-heading"><span class="club-result-check"><Icon name="check"/></span><p class="club-eyebrow">RÄTSEL GELÖST!</p><h1 ref={heading} tabIndex={-1}>Gut entdeckt!</h1><Stars count={game.stars[game.step]}/></div>
          <div class="club-discovery"><div class="club-discovery-art"><ClubPicture motif={station.picture}/><span>DEINE KARTE {game.step+1}</span></div><div><span class="club-correct-label">DAS IST RICHTIG</span><h2>{riddle.answers[riddle.correct].text}</h2><p>{riddle.explanation}</p><span class="club-reference">In der Bibel: {riddle.reference}</span></div></div>
          <div class="club-result-professor"><ProfessorBluff mood="kind" motion="guide"/><div><span>WUSSTEST DU SCHON?</span><p>{riddle.insight}</p></div></div>
          <div class="club-result-actions"><button class="club-secondary" disabled={!canSpeak} onClick={()=>say(`${riddle.explanation} ${riddle.insight}`,true)}><Icon name="sound"/>Noch einmal hören</button><button class="club-primary" onClick={()=>act({type:'next'})}>{game.step===stationCount-1?'Abenteuer beenden':'Weiter zur Karte'}</button></div>
        </>}
      </section>}

      {game.phase==='finished' && <section class="club-finish"><div class="club-finish-sparks" aria-hidden="true">✦ <span>✧</span> ★ <span>✧</span> ✦</div><p class="club-eyebrow">ALLE {stationCount} RÄTSEL GESCHAFFT</p><h1 ref={heading} tabIndex={-1}>Du hast alle <em>Rätsel gelöst!</em></h1><div class="club-finish-professor"><ProfessorBluff mood="victory" motion="celebrate"/></div><p>Die Sternenkarte ist wieder vollständig.<br/>{stationCount} Geschichten entdeckt. <strong>{total} Sterne gesammelt.</strong></p><div class="club-finish-cards">{CLUB_STATIONS.map(s=><div key={s.id}><ClubPicture motif={s.picture}/></div>)}</div><button class="club-primary" onClick={()=>setModal('album')}><Icon name="book"/>Meine Entdeckerkarten ansehen</button><button class="club-text-button" onClick={()=>{setPendingLevel(game.level==='discover'?'detective':'discover');setModal('restart');}}>Ein neues Abenteuer starten</button></section>}

      {audioError&&<p class="club-notice" role="status">{audioError}</p>}
      {!canSpeak&&<p class="club-notice">Dein Browser unterstützt das Vorlesen nicht. Alle Aufgaben sind auch als Text und Bilder da.</p>}
      {storageError&&<p class="club-notice" role="status">Dein Browser kann den Spielstand gerade nicht speichern. Lass die Seite für diese Expedition geöffnet.</p>}
    </main>
    <footer class="club-footer"><a href="/">Biblebluff</a><span>Ein kleines Abenteuer für große Entdecker.</span><div><a href="/kids">Das Gruppenspiel</a><a href="/impressum">Impressum</a><a href="/datenschutz">Datenschutz</a></div></footer>

    {modal==='album'&&<ClubDialog title="Dein Sammelalbum" onClose={()=>setModal(null)}><p class="club-dialog-intro">Für jedes gelöste Rätsel bekommst du eine Karte. Du hast {game.stars.length} von {stationCount} gesammelt.</p><div class="club-album">{CLUB_STATIONS.map((s,i)=><article key={s.id} class={i<game.stars.length?'is-collected':'is-uncollected'}>{i<game.stars.length?<ClubPicture motif={s.picture}/>:<span class="club-card-mystery">?</span>}<span>KARTE {i+1}</span><h3>{i<game.stars.length?s.sticker:'Noch unentdeckt'}</h3>{i<game.stars.length&&<Stars count={game.stars[i]}/>}</article>)}</div><button class="club-primary" onClick={()=>setModal(null)}>Zurück zu meinem Abenteuer</button></ClubDialog>}
    {modal==='help'&&<ClubDialog title="So spielst du" onClose={()=>setModal(null)}><div class="club-help-art"><ProfessorBluff mood="kind" motion="guide"/></div><ol class="club-help-list"><li>Tippe auf das nächste Rätsel auf deiner Karte.</li><li>Hör zu oder lies mit. Der Professor erzählt dir etwas zur Bibelgeschichte.</li><li>Tippe auf eine der drei großen Antworten.</li><li>Brauchst du Hilfe? Die Lupe gibt dir einen Tipp.</li><li>Löse das Rätsel und sammle deine Karte!</li></ol><p>Du hast alle Zeit der Welt. Eine falsche Antwort? Versuch es einfach noch einmal.</p><p>Beim ersten Versuch bekommst du drei Sterne. Ein Tipp oder ein neuer Versuch kostet einen Stern. Einen Stern und deine Karte bekommst du aber immer!</p><button class="club-secondary" disabled={!canSpeak} onClick={()=>say('So spielst du. Tippe auf das nächste Rätsel auf deiner Karte. Hör die Frage an und tippe auf eine der drei Antworten. Der Professor erzählt dir etwas zur Bibelgeschichte. Die Lupe gibt dir einen Tipp. Für jedes gelöste Rätsel bekommst du eine Karte. Du hast alle Zeit der Welt.',true)}><Icon name="sound"/>Erklärung anhören</button><p class="club-small-note">Dein Spiel wird auf diesem Gerät gespeichert. Die Vorlesestimme hängt von deinem Browser ab.</p></ClubDialog>}
    {modal==='restart'&&<ClubDialog title="Neues Abenteuer?" onClose={()=>setModal(null)}><p>Du fängst wieder beim ersten Rätsel an. Deine Sterne und Karten werden dann neu gezählt.</p><fieldset class="club-level club-dialog-level"><legend>Wie möchtest du spielen?</legend><button class={pendingLevel==='discover'?'is-selected':''} aria-pressed={pendingLevel==='discover'} onClick={()=>setPendingLevel('discover')}><b>Ich entdecke</b><small>Einfacher</small></button><button class={pendingLevel==='detective'?'is-selected':''} aria-pressed={pendingLevel==='detective'} onClick={()=>setPendingLevel('detective')}><b>Ich kenne mich aus</b><small>Kniffliger</small></button></fieldset><div class="club-dialog-actions"><button class="club-secondary" onClick={()=>setModal(null)}>Hier weiterspielen</button><button class="club-primary" onClick={()=>restart(pendingLevel)}>Neu starten</button></div></ClubDialog>}
  </div>;
}
