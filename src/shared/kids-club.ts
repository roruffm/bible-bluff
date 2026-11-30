import type { StoryMotif } from './kids-show-questions';

export type ClubLevel = 'discover' | 'detective';
export interface ClubAnswer { text: string; picture?: StoryMotif; symbol?: string }
export interface ClubRiddle {
  question: string; claim: string; answers: [ClubAnswer, ClubAnswer, ClubAnswer]; correct: number;
  hint: string; explanation: string; reference: string; reaction: string;
}
export interface ClubStation { id: string; title: string; picture: StoryMotif; sticker: string; discover: ClubRiddle; detective: ClubRiddle }

export const CLUB_STATIONS: readonly ClubStation[] = [
  { id: 'noah', title: 'Alle an Bord!', picture: 'ark', sticker: 'Die Hoffnungs-Arche',
    discover: { question: 'Wer war mit seiner Familie und den Tieren in der Arche?', claim: 'Daniel kennt sich doch mit Löwen aus. War er nicht auch der Mann auf der Arche?', answers: [{text:'Noah',picture:'ark'},{text:'Maria',picture:'mary'},{text:'Daniel',picture:'lion'}], correct:0, hint:'Sein Name beginnt mit N. Er baute das große Schiff.', explanation:'Noah baute die Arche. Er, seine Familie und die Tiere waren darin während der großen Flut sicher.', reference:'1. Mose 6–8', reaction:'Ach, Noah! Dann habe ich wohl zwei Tiergeschichten durcheinandergebracht.' },
    detective: { question: 'Was brachte die Taube zu Noah zurück?', claim:'Nach so langer Zeit auf See hatten bestimmt alle Hunger. Brachte die Taube nicht ein Brot?', answers:[{text:'Ein Brot',picture:'bread'},{text:'Ein Olivenblatt',picture:'leaf'},{text:'Eine Krone',picture:'crown'}],correct:1,hint:'Es war etwas Grünes. Es zeigte Noah, dass wieder Pflanzen über dem Wasser waren.',explanation:'Die Taube kam mit einem frischen Olivenblatt zurück. Noah erkannte daran, dass das Wasser zurückging.',reference:'1. Mose 8,10–11',reaction:'Ein Blatt! Daraus wird leider kein Sandwich. Aber es machte Noah Mut.' } },
  { id:'jona',title:'Tief im Meer',picture:'three-days',sticker:'Der mutige Neuanfang',
    discover:{question:'Wie lange war Jona im großen Fisch?',claim:'Vierzig Tage kommen in der Bibel doch öfter vor. War Jona nicht auch so lange im Fisch?',answers:[{text:'1 Tag',picture:'one-day'},{text:'40 Tage',picture:'forty-days'},{text:'3 Tage',picture:'three-days'}],correct:2,hint:'Es waren mehr als ein Tag, aber viel weniger als vierzig. Zähle: eins, zwei …',explanation:'Jona war drei Tage und drei Nächte im großen Fisch. Dort betete er zu Gott.',reference:'Jona 2,1–2',reaction:'Drei Tage! Meine innere Uhr braucht offenbar neue Batterien.'},
    detective:{question:'Was tat Jona im Bauch des Fisches?',claim:'Ohne Fenster und Licht konnte er wohl nur schlafen. Oder konnte er dort doch mit Gott reden?',answers:[{text:'Er betete zu Gott',symbol:'Gebet'},{text:'Er baute ein Boot',picture:'boat'},{text:'Er suchte eine Krone',picture:'crown'}],correct:0,hint:'Auch an diesem ungewöhnlichen Ort konnte Jona Gott etwas sagen.',explanation:'Jona betete im Fisch zu Gott. Man braucht keinen besonderen Ort, um mit Gott zu sprechen.',reference:'Jona 2,2–10',reaction:'Ein Gebet im Fischbauch? Dann hört Gott also auch ohne Handyempfang.'} },
  { id:'petrus',title:'Ein seltsamer Schatz',picture:'coin',sticker:'Der überraschende Fund',
    discover:{question:'Wo sollte Petrus eine Münze finden?',claim:'Münzen bewahrt man sicher auf. Meinte Jesus nicht eine Münze unter dem Kopfkissen?',answers:[{text:'In einem Brot',picture:'coin-bread'},{text:'Im Maul eines Fisches',picture:'coin'},{text:'Unter einem Kissen',picture:'coin-pillow'}],correct:1,hint:'Jesus schickte Petrus zum See und sagte ihm, er solle angeln.',explanation:'Jesus sagte Petrus, er solle angeln. Im Maul des ersten Fisches würde er eine Münze finden, um die Tempelsteuer zu bezahlen.',reference:'Matthäus 17,24–27',reaction:'Ein Fisch als Geldbörse! Meine Münzen riechen zum Glück nicht nach See.'},
    detective:{question:'Wofür sollte Petrus die Münze aus dem Fischmaul verwenden?',claim:'Mit einem Schatz kauft man sich doch eine Krone. Oder hatte Jesus etwas anderes damit vor?',answers:[{text:'Eine Krone kaufen',picture:'crown'},{text:'Ein neues Boot kaufen',picture:'boat'},{text:'Die Tempelsteuer bezahlen',picture:'coin'}],correct:2,hint:'Es ging um eine Abgabe für den Tempel. Die Münze reichte für Jesus und Petrus.',explanation:'Jesus sagte Petrus, er solle die Münze als Tempelsteuer für sie beide geben.',reference:'Matthäus 17,24–27',reaction:'Eine Steuer! Und ich hatte schon eine goldene Krone ausgesucht.'} },
  { id:'daniel',title:'Mut bei den Löwen',picture:'lion',sticker:'Der Löwenmut',
    discover:{question:'Wer wurde in eine Löwengrube geworfen und von Gott beschützt?',claim:'Noah war doch der Mann mit den Tieren. War er dann nicht auch bei den Löwen in der Grube?',answers:[{text:'Daniel',picture:'lion'},{text:'Noah',picture:'ark'},{text:'Maria',picture:'mary'}],correct:0,hint:'Sein Name beginnt mit D. Er betete weiter zu Gott, obwohl es verboten wurde.',explanation:'Daniel wurde in die Löwengrube geworfen. Gott sandte seinen Engel und verschloss den Löwen das Maul. Daniel blieb unverletzt.',reference:'Daniel 6,17–24',reaction:'Daniel! Meine Brille hat wohl die falsche Geschichte vergrößert.'},
    detective:{question:'Warum verletzten die Löwen Daniel in dieser Geschichte nicht?',claim:'Ein großes Picknick hätte die Löwen bestimmt satt gemacht. Hat Daniel ihnen Brote gebracht?',answers:[{text:'Daniel brachte ihnen Brote',picture:'bread'},{text:'Gott sandte seinen Engel',symbol:'Engel'},{text:'Daniel versteckte sich in der Arche',picture:'ark'}],correct:1,hint:'Daniel erzählte dem König: Mein Gott hat seinen Engel gesandt.',explanation:'Daniel sagte, dass Gott seinen Engel gesandt und den Löwen das Maul verschlossen hatte. Darum hatten sie ihm nichts getan.',reference:'Daniel 6,23',reaction:'Ein Engel! Mein Picknickplan war wohl doch nicht die Lösung.'} },
  { id:'teilen',title:'Ein großes Picknick',picture:'five-breads-two-fish',sticker:'Das kleine große Geschenk',
    discover:{question:'Was hatte der Junge dabei, bevor Jesus viele Menschen satt machte?',claim:'Für ein Picknick würde ich Feigen und Käse mitnehmen. Hatte der Junge nicht genau das dabei?',answers:[{text:'3 Brote und Milch',picture:'three-breads-milk'},{text:'7 Feigen und Käse',picture:'seven-figs-cheese'},{text:'5 Brote und 2 Fische',picture:'five-breads-two-fish'}],correct:2,hint:'Zähle eine ganze Hand voll Brote. Dazu kamen zwei Fische.',explanation:'Ein Junge hatte fünf Gerstenbrote und zwei Fische. Jesus dankte Gott und verteilte das Essen. Alle wurden satt.',reference:'Johannes 6,9–13',reaction:'Fünf Brote und zwei Fische! Mein Einkaufszettel war völlig falsch.'},
    detective:{question:'Wie viele Körbe wurden mit den übrigen Brotstücken gefüllt?',claim:'So viele Menschen und am Ende noch Essen übrig? Vielleicht ein einziger Korb?',answers:[{text:'12 Körbe',symbol:'12'},{text:'1 Korb',symbol:'1'},{text:'3 Körbe',symbol:'3'}],correct:0,hint:'Es waren so viele Körbe, wie Jesus Jünger hatte: zehn plus zwei.',explanation:'Nachdem alle gegessen hatten, sammelten die Jünger die übrigen Stücke. Sie füllten zwölf Körbe.',reference:'Johannes 6,12–13',reaction:'Zwölf Körbe! Dann war das wirklich mehr als ein kleiner Pausensnack.'} },
  { id:'sturm',title:'Ruhe auf dem See',picture:'boat',sticker:'Der Hoffnungs-Kompass',
    discover:{question:'Was tat Jesus, als seine Freunde im Sturm Angst hatten?',claim:'Bei so viel Wind muss man kräftig rudern. Hat Jesus das Boot allein ans Ufer gerudert?',answers:[{text:'Er baute eine Arche',picture:'ark-build'},{text:'Er sprach zu Wind und Wellen',picture:'boat'},{text:'Er holte Brot',picture:'bread'}],correct:1,hint:'Jesus brauchte keine Ruder. Er sagte dem Wind und dem See, dass sie still werden sollten.',explanation:'Jesus stand auf und sprach zu Wind und Wellen. Der Wind legte sich, und der See wurde ganz still.',reference:'Markus 4,35–41',reaction:'Er sprach, und es wurde still! Das klappt bei meinem quietschenden Schreibtisch leider nicht.'},
    detective:{question:'Was tat Jesus, bevor die Jünger ihn im Sturm weckten?',claim:'Er stand sicher am Ruder und schaute nach dem Wetter. Oder hatte er es sich gemütlich gemacht?',answers:[{text:'Er suchte eine Münze',picture:'coin'},{text:'Er baute eine Arche',picture:'ark-build'},{text:'Er schlief auf einem Kissen',picture:'coin-pillow'}],correct:2,hint:'Markus erzählt von einem Kissen hinten im Boot.',explanation:'Jesus schlief hinten im Boot auf einem Kissen. Die Jünger weckten ihn. Danach brachte er den Sturm zum Schweigen.',reference:'Markus 4,38–39',reaction:'Er schlief! Und ich dachte, nur ich könnte bei so viel Lärm ein Nickerchen machen.'} },
];

export interface ClubGame {
  version: 1; level: ClubLevel; step: number; phase: 'map'|'question'|'reveal'|'finished';
  stars: number[]; wrong: number[]; hinted: boolean;
}
export type ClubAction = {type:'start'}|{type:'answer';index:number}|{type:'hint'}|{type:'next'};
export const freshClubGame = (level: ClubLevel = 'discover'): ClubGame => ({version:1,level,step:0,phase:'map',stars:[],wrong:[],hinted:false});
export function clubRiddle(game: ClubGame) { return CLUB_STATIONS[Math.min(game.step,CLUB_STATIONS.length-1)][game.level]; }
export function updateClubGame(game: ClubGame, action: ClubAction): ClubGame {
  if(action.type==='start' && game.phase==='map') return {...game,phase:'question'};
  if(action.type==='hint' && game.phase==='question') return {...game,hinted:true};
  if(action.type==='answer' && game.phase==='question' && Number.isInteger(action.index) && action.index>=0 && action.index<3 && !game.wrong.includes(action.index)) {
    if(action.index!==clubRiddle(game).correct) return {...game,wrong:[...game.wrong,action.index]};
    const earned = Math.max(1,3-game.wrong.length-(game.hinted?1:0));
    return {...game,phase:'reveal',stars:[...game.stars,earned]};
  }
  if(action.type==='next' && game.phase==='reveal') {
    const step=game.step+1;
    return {...game,step,phase:step===CLUB_STATIONS.length?'finished':'map',wrong:[],hinted:false};
  }
  return game;
}
/** Treat device storage as untrusted; malformed/old saves must never break a child's next visit. */
export function readClubGame(raw: string|null): ClubGame|null {
  try {
    const g=JSON.parse(raw || 'null');
    if(!g || g.version!==1 || !['discover','detective'].includes(g.level) || !Number.isInteger(g.step) || g.step<0 || g.step>6 || !['map','question','reveal','finished'].includes(g.phase) || !Array.isArray(g.stars) || !g.stars.every((v:unknown)=>Number.isInteger(v) && Number(v)>=1 && Number(v)<=3) || !Array.isArray(g.wrong) || !g.wrong.every((v:unknown)=>Number.isInteger(v) && Number(v)>=0 && Number(v)<3) || new Set(g.wrong).size!==g.wrong.length || g.wrong.length>2 || typeof g.hinted!=='boolean') return null;
    if(g.phase==='finished' ? g.step!==6 || g.stars.length!==6 : g.step>=6 || g.stars.length!==g.step+(g.phase==='reveal'?1:0)) return null;
    if(g.phase==='question' && g.wrong.includes(clubRiddle(g).correct)) return null;
    return g;
  } catch { return null; }
}
