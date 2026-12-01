import { CLUB_STATIONS, type ClubLevel } from './kids-club';

export const CLUB_LINES = {
  welcome: 'Hallo! Ich bin Salomäh, dein Bibelschaf. Komm, wir entdecken die Bibel!',
  chooseStory: 'Meine Ohren sind gespitzt! Welche Geschichte entdecken wir heute?',
  question: 'Ohren auf! Welches Bild passt zur Frage?',
  wait: 'Mähoment mal! Ich knobele mit dir. Lass dir Zeit!',
  retry: 'Huch, das war’s noch nicht. Wir finden es zusammen!',
  hint: 'Ohren auf! Wir schauen zusammen. Hier kommt dein Tipp!',
  correct: 'Das haben wir zusammen rausgefunden!',
  chooseNext: 'Welche Geschichte möchtest du als Nächstes entdecken?',
  next: 'Bereit für die nächste Geschichte? Tippe auf Weiter.',
  finish: 'Geschafft! Du hast alle Geschichten entdeckt. Schau dir deine Karten an!',
  puzzleChoose: 'Ich liebe Puzzle! Welches Bild setzen wir zusammen?',
  puzzleIntro: 'Tippe ein Puzzleteil an. Tippe dann auf seinen Platz im Bild. Du kannst es auch dorthin ziehen.',
  puzzleInstructions: 'Tippe ein Puzzleteil an. Tippe dann auf seinen Platz im Bild. Du kannst es auch dorthin ziehen. Bild ansehen zeigt dir die Vorlage. Mit Hilf mir setze ich ein Teil für dich ein.',
  puzzleSelect: 'Mähoment mal! Wo gehört dein Teil hin? Tippe auf seinen Platz.',
  puzzleRetry: 'Huch, das passt noch nicht. Suchen wir einen anderen Platz!',
  puzzleFit: 'Passt! Wollig gut gemacht!',
  puzzleHelp: 'Ein Teil von mir, der nächste Versuch von dir!',
  puzzleFirst: 'Wähle zuerst ein Puzzleteil aus. Dann suchst du seinen Platz.',
  puzzleDone: 'Mähchtig gut! Dein ganzes Bild ist fertig!',
  quizHelp: 'Wähle eine Geschichte oder spiele die Reise der Reihe nach. Schau dir die Frage und die drei Bilder an. Tippe auf das Bild, das passt. Mit Hilf mir bekommst du einen Tipp. Du darfst es immer noch einmal versuchen.',
  paintChoose: 'Meine Wolle ist hell. Dein Bild darf kunterbunt werden! Welches nimmst du?',
  paintIntro: 'Wähle eine Farbe. Tippe dann auf eine Fläche im Bild. Du darfst alle Farben nehmen!',
  paintSaved: 'So viele schöne Farben! Dein Bild ist bereit zum Speichern.',
  greetHello: 'Mäh, hallo! Schön, dass du da bist!',
  greetWool: 'Hihi, das kitzelt bis in die Wolle!',
  greetCurious: 'Meine Ohren sind bereit. Wo führt unser Abenteuer hin?',
  paintColor: 'Oh, die Farbe gefällt mir! Dein Bild wird bunt.',
  paintColorMix: 'Ein Klecks hier, ein Klecks da. Das ist deine Idee!',
  woolPuzzleSearch: 'Mähoment mal! Hast du mein Puzzleteil gesehen?',
  woolLeafSearch: 'Mähoment mal! Wo steckt denn mein Blatt?',
  woolBrushSearch: 'Mein Pinsel ist weg. Hast du ihn gesehen?',
  woolPuzzleFound: 'Da ist es ja! Das Puzzleteil steckt in meiner Wolle!',
  woolLeafFound: 'Hihi! Mein Blatt hat sich in der Wolle versteckt!',
  woolBrushFound: 'Gefunden! Mein Pinsel steckt mitten in der Wolle!',
} as const;
export type ClubLine = keyof typeof CLUB_LINES;
/** Greetings rotate only on a deliberate tap; game progress and story text stay unchanged. */
export function clubGreetingLine(tap:number):ClubLine {
  const lines=['greetHello','greetWool','greetCurious'] as const;
  return lines[Number.isFinite(tap)?Math.max(0,Math.floor(tap))%lines.length:0];
}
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
