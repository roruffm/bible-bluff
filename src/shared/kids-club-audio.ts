import { CLUB_STATIONS, type ClubLevel } from './kids-club';

export const CLUB_LINES = {
  welcome: 'Hallo! Ich bin Professor Bluff. Entdecke mit mir die Geschichten der Bibel!',
  chooseStory: 'Welche Geschichte entdecken wir heute? Tippe auf ein Bild!',
  question: 'Schau dir die Bilder an. Welches passt zur Frage?',
  wait: 'Du hast Zeit. Ich warte auf deine Antwort.',
  retry: 'Das macht nichts. Versuch es noch einmal. Du schaffst das!',
  hint: 'Ich helfe dir! Hier kommt dein Tipp.',
  correct: 'Richtig! Das hast du herausgefunden!',
  chooseNext: 'Welche Geschichte möchtest du als Nächstes entdecken?',
  next: 'Bereit für die nächste Geschichte? Tippe auf Weiter.',
  finish: 'Geschafft! Du hast alle Geschichten entdeckt. Schau dir deine Karten an!',
  puzzleChoose: 'Welches Bild setzen wir zusammen? Wähle dein Lieblingsbild!',
  puzzleIntro: 'Tippe ein Puzzleteil an. Tippe dann auf seinen Platz im Bild. Du kannst es auch dorthin ziehen.',
  puzzleInstructions: 'Tippe ein Puzzleteil an. Tippe dann auf seinen Platz im Bild. Du kannst es auch dorthin ziehen. Bild ansehen zeigt dir die Vorlage. Mit Hilf mir setze ich ein Teil für dich ein.',
  puzzleSelect: 'Prima! Tippe jetzt auf den Platz, an den dein Teil gehört.',
  puzzleRetry: 'Noch nicht ganz. Probiere einen anderen Platz.',
  puzzleFit: 'Das passt! Ein Stück mehr von deiner Geschichte!',
  puzzleHelp: 'Ich habe ein Teil für dich eingesetzt. Jetzt bist du wieder dran!',
  puzzleFirst: 'Wähle zuerst ein Puzzleteil aus. Dann suchst du seinen Platz.',
  puzzleDone: 'Dein Bild ist fertig! Toll, wie du es zusammengesetzt hast!',
  quizHelp: 'Wähle eine Geschichte oder spiele die Reise der Reihe nach. Schau dir die Frage und die drei Bilder an. Tippe auf das Bild, das passt. Mit Hilf mir bekommst du einen Tipp. Du darfst es immer noch einmal versuchen.',
  paintChoose: 'Welches Bild möchtest du bunt machen? Wähle dein Lieblingsbild!',
  paintIntro: 'Wähle eine Farbe. Tippe dann auf eine Fläche im Bild. Du darfst alle Farben nehmen!',
  paintSaved: 'Dein Bild ist bereit zum Speichern. Toll, wie bunt es geworden ist!',
} as const;
export type ClubLine = keyof typeof CLUB_LINES;
export type QuizAudioPart = 'question'|'hint'|'explanation'|'insight';
export const clubLineAudio=(line:ClubLine)=>'club-'+line.replace(/[A-Z]/g,c=>'-'+c.toLowerCase());
export const clubQuizAudio=(storyId:string,level:ClubLevel,part:QuizAudioPart)=>'quiz-'+storyId+'-'+(level==='discover'?'einfach':'knifflig')+'-'+part;
export interface ClubAudioCue { id:string; file:string; section:string; text:string }
export const CLUB_AUDIO_CUES:readonly ClubAudioCue[] = [
  ...Object.entries(CLUB_LINES).map(([line,text])=>({id:clubLineAudio(line as ClubLine),file:clubLineAudio(line as ClubLine)+'.mp3',section:'Begleitung',text})),
  ...CLUB_STATIONS.flatMap(station=>(['discover','detective'] as const).flatMap(level=>{
    const r=station[level];
    const parts:Record<QuizAudioPart,string>={
      question: r.context+' '+r.question+' '+r.answers.map((a,i)=>'Bild '+(i+1)+': '+a.text+'.').join(' ')+' Welches Bild passt? Tippe darauf.',
      hint:r.hint, explanation:r.explanation, insight:r.insight,
    };
    return (Object.keys(parts) as QuizAudioPart[]).map(part=>({id:clubQuizAudio(station.id,level,part),file:clubQuizAudio(station.id,level,part)+'.mp3',section:station.title+' · '+(level==='discover'?'Einfach':'Knifflig'),text:parts[part]}));
  })),
];
