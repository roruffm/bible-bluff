import type { StoryMotif } from './kids-show-questions';

export type ClubLevel = 'discover' | 'detective';
export const CLUB_COUNT_PICTURES = {
  'baskets-1': { kind: 'baskets', count: 1 },
  'baskets-3': { kind: 'baskets', count: 3 },
  'baskets-12': { kind: 'baskets', count: 12 },
  'sheep-7': { kind: 'sheep', count: 7 },
  'sheep-12': { kind: 'sheep', count: 12 },
  'sheep-100': { kind: 'sheep', count: 100 },
  'friends-2': { kind: 'friends', count: 2 },
  'friends-4': { kind: 'friends', count: 4 },
  'friends-12': { kind: 'friends', count: 12 },
} as const;
export type ClubCountPicture = keyof typeof CLUB_COUNT_PICTURES;
export type ClubScenePicture = 'sheep' | 'house' | 'help' | 'friends' | 'bed' | 'children' | 'shepherd' | 'coins' | 'prayer' | 'angel' | 'horse' | 'healed' | 'calm-sea';
export type ClubExtraPicture = ClubScenePicture | ClubCountPicture;
export type ClubPicture = StoryMotif | ClubExtraPicture;
export interface ClubAnswer { text: string; picture: ClubPicture }
export interface ClubRiddle {
  question: string; context: string; answers: [ClubAnswer, ClubAnswer, ClubAnswer]; correct: number;
  hint: string; explanation: string; reference: string; insight: string;
}
export interface ClubStation { id: string; title: string; picture: ClubPicture; sticker: string; discover: ClubRiddle; detective: ClubRiddle }

export const CLUB_STATIONS: readonly ClubStation[] = [
  {
    "id": "noah",
    "title": "Alle an Bord!",
    "picture": "ark",
    "sticker": "Noahs großes Schiff",
    "discover": {
      "question": "Wer fuhr mit den Tieren auf der Arche?",
      "context": "Gott sagt einem Mann: Baue ein großes Schiff! Deine Familie und viele Tiere sollen darin Platz haben.",
      "answers": [
        {
          "text": "Noah",
          "picture": "ark"
        },
        {
          "text": "Maria",
          "picture": "mary"
        },
        {
          "text": "Daniel",
          "picture": "lion"
        }
      ],
      "correct": 0,
      "hint": "Sein Name fängt mit N an. Er baute das Schiff.",
      "explanation": "Das war Noah. Sein Schiff heißt Arche. Seine Familie und die Tiere waren darin sicher.",
      "reference": "1. Mose 6–8",
      "insight": "Später lässt Noah Vögel aus dem Schiff fliegen. So findet er heraus, ob das Wasser schon weniger wird."
    },
    "detective": {
      "question": "Was brachte die Taube zu Noah zurück?",
      "context": "Überall war Wasser. Noah wartet auf trockenes Land. Er lässt eine Taube aus dem Schiff fliegen.",
      "answers": [
        {
          "text": "Ein Brot",
          "picture": "bread"
        },
        {
          "text": "Ein Olivenblatt",
          "picture": "leaf"
        },
        {
          "text": "Eine Krone",
          "picture": "crown"
        }
      ],
      "correct": 1,
      "hint": "Es war grün und wuchs an einem Baum.",
      "explanation": "Die Taube brachte ein frisches Olivenblatt. Nun wusste Noah: Das Wasser wird weniger!",
      "reference": "1. Mose 8,10–12",
      "insight": "Eine Woche später lässt Noah die Taube wieder los. Diesmal kommt sie nicht zurück. Bald können alle das Schiff verlassen."
    }
  },
  {
    "id": "jona",
    "title": "Im großen Fisch",
    "picture": "three-days",
    "sticker": "Jona bekommt eine neue Chance",
    "discover": {
      "question": "Wie lange war Jona im großen Fisch?",
      "context": "Jona läuft vor Gottes Auftrag weg. Später landet er im Meer. Ein großer Fisch verschluckt ihn.",
      "answers": [
        {
          "text": "1 Tag",
          "picture": "one-day"
        },
        {
          "text": "40 Tage",
          "picture": "forty-days"
        },
        {
          "text": "3 Tage",
          "picture": "three-days"
        }
      ],
      "correct": 2,
      "hint": "Zähle mit: eins, zwei und noch ein Tag!",
      "explanation": "Jona war drei Tage und drei Nächte im Fisch. Dort sprach er mit Gott.",
      "reference": "Jona 1–3",
      "insight": "Später darf Jona noch einmal losgehen. Gott gibt ihm eine neue Chance."
    },
    "detective": {
      "question": "Was tat Jona im Bauch des Fisches?",
      "context": "Jona ist weit weg von zu Hause. Er steckt im Bauch des Fisches. Aber Gott ist auch dort für ihn da.",
      "answers": [
        {
          "text": "Er betete zu Gott",
          "picture": "prayer"
        },
        {
          "text": "Er baute ein Boot",
          "picture": "boat"
        },
        {
          "text": "Er suchte eine Krone",
          "picture": "crown"
        }
      ],
      "correct": 0,
      "hint": "Jona konnte Gott auch dort alles sagen.",
      "explanation": "Jona betete. Er erzählte Gott von seiner Angst und dankte ihm für seine Hilfe.",
      "reference": "Jona 2",
      "insight": "Du brauchst keinen besonderen Ort zum Beten. Du kannst Gott auch im Bett oder auf dem Schulhof etwas sagen."
    }
  },
  {
    "id": "petrus",
    "title": "Ein Fisch als Geldbörse",
    "picture": "coin",
    "sticker": "Die Münze im Fisch",
    "discover": {
      "question": "Wo sollte Petrus eine Münze finden?",
      "context": "Jesus und Petrus brauchen Geld für den Tempel. Das ist ein großes Haus, in dem Menschen zu Gott beten. Jesus weiß Rat.",
      "answers": [
        {
          "text": "In einem Brot",
          "picture": "coin-bread"
        },
        {
          "text": "Im Maul eines Fisches",
          "picture": "coin"
        },
        {
          "text": "Unter einem Kissen",
          "picture": "coin-pillow"
        }
      ],
      "correct": 1,
      "hint": "Jesus sagt zu Petrus: Geh zum See und angle!",
      "explanation": "Jesus sagt: Im Maul des ersten Fisches wirst du eine Münze finden. Sie reicht für Jesus und Petrus.",
      "reference": "Matthäus 17,24–27",
      "insight": "Jesus gibt Petrus einen genauen Auftrag. Petrus soll zum See gehen und den ersten Fisch nehmen, den er fängt."
    },
    "detective": {
      "question": "Wofür war die Münze aus dem Fischmaul?",
      "context": "Männer kommen zu Petrus und wollen Geld einsammeln. Jesus schickt ihn zum Angeln. Dabei geht es diesmal nicht ums Essen.",
      "answers": [
        {
          "text": "Für eine Krone",
          "picture": "crown"
        },
        {
          "text": "Für ein neues Boot",
          "picture": "boat"
        },
        {
          "text": "Für die Tempelsteuer",
          "picture": "coins"
        }
      ],
      "correct": 2,
      "hint": "Das Geld war für den Tempel bestimmt. Dort beteten die Menschen zu Gott.",
      "explanation": "Die Münze war für die Tempelsteuer. Das war Geld für den Tempel. Sie reichte für Jesus und Petrus zusammen.",
      "reference": "Matthäus 17,24–27",
      "insight": "Jesus denkt auch an Petrus. Die eine Münze reicht für beide."
    }
  },
  {
    "id": "daniel",
    "title": "Mut bei den Löwen",
    "picture": "lion",
    "sticker": "Daniel und die Löwen",
    "discover": {
      "question": "Wer war bei den Löwen in der Grube?",
      "context": "Ein König verbietet, zu Gott zu beten. Ein Mann betet trotzdem weiter. Dafür wird er zu den Löwen gebracht.",
      "answers": [
        {
          "text": "Daniel",
          "picture": "lion"
        },
        {
          "text": "Noah",
          "picture": "ark"
        },
        {
          "text": "Maria",
          "picture": "mary"
        }
      ],
      "correct": 0,
      "hint": "Sein Name fängt mit D an. Er vertraute Gott.",
      "explanation": "Das war Daniel. Gott schickte einen Engel. Die Löwen taten Daniel nichts.",
      "reference": "Daniel 6",
      "insight": "Daniel sprach jeden Tag mit Gott. Du darfst Gott auch erzählen, wenn du Angst hast."
    },
    "detective": {
      "question": "Warum taten die Löwen Daniel nichts?",
      "context": "Daniel ist die ganze Nacht bei den Löwen. Am Morgen kommt der König. Besorgt ruft er nach Daniel.",
      "answers": [
        {
          "text": "Daniel gab ihnen Brot",
          "picture": "bread"
        },
        {
          "text": "Gott schickte einen Engel",
          "picture": "angel"
        },
        {
          "text": "Daniel war in der Arche",
          "picture": "ark"
        }
      ],
      "correct": 1,
      "hint": "Daniel sagt: Mein Gott hat seinen Engel geschickt.",
      "explanation": "Gott schickte einen Engel. Er hielt die Mäuler der Löwen zu. Daniel blieb heil.",
      "reference": "Daniel 6",
      "insight": "Der König hört Daniels Stimme und freut sich. Schnell lässt er Daniel aus der Grube holen."
    }
  },
  {
    "id": "teilen",
    "title": "Alle werden satt",
    "picture": "five-breads-two-fish",
    "sticker": "Das große Picknick",
    "discover": {
      "question": "Was hatte der Junge zu essen dabei?",
      "context": "Viele Menschen sind bei Jesus. Sie haben Hunger. Ein Junge hat etwas zu essen dabei. Reicht das für alle?",
      "answers": [
        {
          "text": "3 Brote und Milch",
          "picture": "three-breads-milk"
        },
        {
          "text": "7 Feigen und Käse",
          "picture": "seven-figs-cheese"
        },
        {
          "text": "5 Brote und 2 Fische",
          "picture": "five-breads-two-fish"
        }
      ],
      "correct": 2,
      "hint": "So viele Brote wie Finger an einer Hand. Dazu zwei Fische.",
      "explanation": "Der Junge hatte fünf Brote und zwei Fische. Jesus dankte Gott und verteilte das Essen. Alle wurden satt!",
      "reference": "Johannes 6,9–13",
      "insight": "Am Ende war sogar noch Essen übrig. Jesus ließ die Reste einsammeln."
    },
    "detective": {
      "question": "Wie viele Körbe voller Brot blieben übrig?",
      "context": "Alle haben genug gegessen. Jetzt sammeln die Freunde von Jesus die Brotstücke ein. Nichts soll weggeworfen werden.",
      "answers": [
        {
          "text": "12 Körbe",
          "picture": "baskets-12"
        },
        {
          "text": "1 Korb",
          "picture": "baskets-1"
        },
        {
          "text": "3 Körbe",
          "picture": "baskets-3"
        }
      ],
      "correct": 0,
      "hint": "Rechne zehn plus zwei. So viele Körbe waren es.",
      "explanation": "Die Freunde von Jesus füllten zwölf Körbe mit den Resten.",
      "reference": "Johannes 6,12–13",
      "insight": "Jesus wollte, dass nichts vom Brot verloren geht. Auch wir können gut mit Essen umgehen."
    }
  },
  {
    "id": "sturm",
    "title": "Ruhe auf dem See",
    "picture": "boat",
    "sticker": "Jesus macht den Sturm still",
    "discover": {
      "question": "Wie machte Jesus den Sturm still?",
      "context": "Jesus und seine Freunde sind im Boot. Plötzlich kommt ein Sturm. Die Wellen werden groß. Die Freunde haben Angst.",
      "answers": [
        {
          "text": "Er baute eine Arche",
          "picture": "ark-build"
        },
        {
          "text": "Er sprach zu Wind und Wellen",
          "picture": "calm-sea"
        },
        {
          "text": "Er holte Brot",
          "picture": "bread"
        }
      ],
      "correct": 1,
      "hint": "Jesus brauchte keine Ruder. Er sagte dem Sturm etwas.",
      "explanation": "Jesus sprach zu Wind und Wellen. Der Wind hörte auf. Der See wurde ganz ruhig.",
      "reference": "Markus 4,35–41",
      "insight": "Die Freunde staunen: Sogar Wind und Wellen hören auf Jesus!"
    },
    "detective": {
      "question": "Was tat Jesus, bevor seine Freunde ihn weckten?",
      "context": "Der Sturm ist laut. Wasser läuft ins Boot. Die Freunde rufen nach Jesus. Sie brauchen seine Hilfe.",
      "answers": [
        {
          "text": "Er suchte eine Münze",
          "picture": "coin"
        },
        {
          "text": "Er baute eine Arche",
          "picture": "ark-build"
        },
        {
          "text": "Er schlief auf einem Kissen",
          "picture": "bed"
        }
      ],
      "correct": 2,
      "hint": "Hinten im Boot lag ein Kissen. Was macht man darauf?",
      "explanation": "Jesus schlief auf einem Kissen. Seine Freunde weckten ihn. Dann machte er den Sturm still.",
      "reference": "Markus 4,38–39",
      "insight": "Die Freunde sagen Jesus, dass sie Angst haben. Auch du darfst mit Gott über deine Sorgen reden."
    }
  },
  {
    "id": "geburt",
    "title": "Ein Baby ist da!",
    "picture": "manger",
    "sticker": "Jesus kommt zur Welt",
    "discover": {
      "question": "Wo lag Jesus als Baby?",
      "context": "Maria und Josef sind in Bethlehem. Dort wird Jesus geboren. Maria wickelt ihr Baby warm ein.",
      "answers": [
        {
          "text": "Auf einem Schiff",
          "picture": "ship"
        },
        {
          "text": "In einer Krippe",
          "picture": "manger"
        },
        {
          "text": "Unter einem Baum",
          "picture": "tree"
        }
      ],
      "correct": 1,
      "hint": "Es war ein Futterkasten für Tiere. Sein Name fängt mit K an.",
      "explanation": "Jesus lag in einer Krippe. Das ist ein Futterkasten für Tiere. Dort hatte Maria ihr Baby hingelegt.",
      "reference": "Lukas 2,1–7",
      "insight": "Jesus kam als kleines Baby zur Welt. Er weiß, wie es ist, ein Kind zu sein."
    },
    "detective": {
      "question": "Wer hörte auf dem Feld von Jesu Geburt?",
      "context": "Es ist Nacht. Draußen wachen Menschen bei ihren Tieren. Da kommt ein Engel mit einer guten Nachricht.",
      "answers": [
        {
          "text": "Die Hirten",
          "picture": "shepherd"
        },
        {
          "text": "Ein König",
          "picture": "crown"
        },
        {
          "text": "Fischer im Boot",
          "picture": "boat"
        }
      ],
      "correct": 0,
      "hint": "Diese Menschen passen auf Schafe auf.",
      "explanation": "Es waren Hirten. Sie passten auf ihre Schafe auf. Der Engel erzählte ihnen: Jesus ist geboren!",
      "reference": "Lukas 2,8–20",
      "insight": "Die Hirten machten sich gleich auf den Weg zu Jesus. Die gute Nachricht wollten sie weitererzählen."
    }
  },
  {
    "id": "zachaeus",
    "title": "Hoch im Baum",
    "picture": "tree",
    "sticker": "Jesus sieht Zachäus",
    "discover": {
      "question": "Worauf kletterte Zachäus, um Jesus zu sehen?",
      "context": "Zachäus ist klein. Vor ihm stehen viele Leute. Er möchte Jesus unbedingt sehen. Da hat er eine Idee!",
      "answers": [
        {
          "text": "Auf ein Schiff",
          "picture": "ship"
        },
        {
          "text": "Auf ein Pferd",
          "picture": "horse"
        },
        {
          "text": "Auf einen Baum",
          "picture": "tree"
        }
      ],
      "correct": 2,
      "hint": "Dort wachsen Blätter. Der Stamm ist aus Holz.",
      "explanation": "Zachäus kletterte auf einen Baum. Jesus sah ihn und rief ihn beim Namen.",
      "reference": "Lukas 19,1–10",
      "insight": "Jesus wollte Zachäus besuchen. Er ging nicht einfach an ihm vorbei."
    },
    "detective": {
      "question": "Was wollte Zachäus nach Jesu Besuch tun?",
      "context": "Zachäus ist reich. Viele Leute mögen ihn nicht. Jesus besucht ihn trotzdem. Danach möchte Zachäus etwas ändern.",
      "answers": [
        {
          "text": "Eine Krone kaufen",
          "picture": "crown"
        },
        {
          "text": "Geld an arme Menschen geben",
          "picture": "coins"
        },
        {
          "text": "Ein Schiff bauen",
          "picture": "ark-build"
        }
      ],
      "correct": 1,
      "hint": "Er wollte nicht mehr alles für sich behalten.",
      "explanation": "Zachäus wollte die Hälfte seines Besitzes den Armen geben. Wem er zu viel Geld abgenommen hatte, wollte er es vierfach zurückgeben.",
      "reference": "Lukas 19,8–10",
      "insight": "Zachäus wollte Fehler wiedergutmachen. Auch du kannst dich entschuldigen und etwas wieder in Ordnung bringen."
    }
  },
  {
    "id": "schaf",
    "title": "Ein Schaf fehlt!",
    "picture": "sheep",
    "sticker": "Das Schaf ist wieder da",
    "discover": {
      "question": "Welches Tier sucht der Hirte?",
      "context": "Jesus erzählt eine Geschichte. Ein Mann hat viele Tiere. Eines fehlt! Der Mann geht los und sucht es.",
      "answers": [
        {
          "text": "Ein Schaf",
          "picture": "sheep"
        },
        {
          "text": "Ein Kamel",
          "picture": "camel"
        },
        {
          "text": "Eine Eselin",
          "picture": "donkey"
        }
      ],
      "correct": 0,
      "hint": "Es hat weiche Wolle und macht Mäh!",
      "explanation": "Er sucht ein Schaf. Als er es findet, trägt er es voller Freude nach Hause.",
      "reference": "Lukas 15,3–7",
      "insight": "Ein Hirte passt auf Schafe auf. Auch das eine verlorene Schaf ist ihm wichtig."
    },
    "detective": {
      "question": "Wie viele Schafe hatte der Hirte am Anfang?",
      "context": "Ein Schaf ist weg. Der Hirte sucht so lange, bis er es findet. Auch dieses eine Tier soll wieder bei ihm sein.",
      "answers": [
        {
          "text": "12 Schafe",
          "picture": "sheep-12"
        },
        {
          "text": "7 Schafe",
          "picture": "sheep-7"
        },
        {
          "text": "100 Schafe",
          "picture": "sheep-100"
        }
      ],
      "correct": 2,
      "hint": "Es waren zehn mal zehn Schafe.",
      "explanation": "Der Hirte hatte hundert Schafe. Als eines fehlte, machte er sich auf die Suche.",
      "reference": "Lukas 15,3–7",
      "insight": "Jesus zeigt mit dieser Geschichte: Gott freut sich über jeden Menschen, der zu ihm zurückkommt."
    }
  },
  {
    "id": "helfen",
    "title": "Hilfe am Weg",
    "picture": "help",
    "sticker": "Einer bleibt stehen",
    "discover": {
      "question": "Was tat der Mann aus Samarien?",
      "context": "Ein Mann liegt verletzt am Weg. Einige Leute gehen vorbei. Dann kommt ein Mann aus Samarien. Er bleibt stehen.",
      "answers": [
        {
          "text": "Er ging einfach weiter",
          "picture": "runner"
        },
        {
          "text": "Er half dem verletzten Mann",
          "picture": "help"
        },
        {
          "text": "Er versteckte sich im Baum",
          "picture": "tree"
        }
      ],
      "correct": 1,
      "hint": "Er ließ den verletzten Mann nicht allein.",
      "explanation": "Er half dem Mann und verband seine Wunden. Dann brachte er ihn an einen sicheren Ort.",
      "reference": "Lukas 10,30–37",
      "insight": "Wenn du siehst, dass jemand Hilfe braucht, kannst du einen Erwachsenen holen."
    },
    "detective": {
      "question": "Wohin brachte der Helfer den verletzten Mann?",
      "context": "Der Mann aus Samarien hat die Wunden verbunden. Jetzt sucht er einen Ort, an dem der Verletzte bleiben kann.",
      "answers": [
        {
          "text": "In ein Gasthaus",
          "picture": "house"
        },
        {
          "text": "Auf ein Schiff",
          "picture": "ship"
        },
        {
          "text": "In einen Palast",
          "picture": "crown"
        }
      ],
      "correct": 0,
      "hint": "Dort kann man ein Zimmer zum Schlafen bekommen.",
      "explanation": "Er brachte ihn in ein Gasthaus. In der Bibel heißt es Herberge. Er bezahlte auch für seine Pflege.",
      "reference": "Lukas 10,33–35",
      "insight": "Der Helfer kannte den Mann vorher nicht. Trotzdem kümmerte er sich um ihn."
    }
  },
  {
    "id": "freunde",
    "title": "Freunde packen an",
    "picture": "friends",
    "sticker": "Zusammen zu Jesus",
    "discover": {
      "question": "Wie brachten die Freunde den Mann zu Jesus?",
      "context": "Ein Mann kann nicht laufen. Seine Freunde tragen ihn zu Jesus. Doch das Haus ist voll. Sie kommen nicht durch die Tür.",
      "answers": [
        {
          "text": "Mit einem Boot",
          "picture": "boat"
        },
        {
          "text": "Über einen Baum",
          "picture": "tree"
        },
        {
          "text": "Durch ein Loch im Dach",
          "picture": "house"
        }
      ],
      "correct": 2,
      "hint": "Die Freunde machen oben am Haus eine Öffnung.",
      "explanation": "Die Freunde machten ein Loch ins Dach. Dann ließen sie den Mann auf seiner Matte zu Jesus hinunter.",
      "reference": "Markus 2,1–12",
      "insight": "Die Freunde gaben nicht auf. Gemeinsam fanden sie einen Weg, ihrem Freund zu helfen."
    },
    "detective": {
      "question": "Was tat der Mann, nachdem Jesus ihn geheilt hatte?",
      "context": "Die Freunde haben den Mann zu Jesus gebracht. Er kann nicht laufen. Jesus sieht ihn und spricht mit ihm.",
      "answers": [
        {
          "text": "Er blieb auf seiner Matte liegen",
          "picture": "bed"
        },
        {
          "text": "Er stand auf und trug seine Matte",
          "picture": "healed"
        },
        {
          "text": "Er kletterte auf einen Baum",
          "picture": "tree"
        }
      ],
      "correct": 1,
      "hint": "Seine Freunde mussten ihn danach nicht mehr tragen.",
      "explanation": "Jesus heilte den Mann. Er stand auf, nahm seine Matte und ging nach Hause.",
      "reference": "Markus 2,10–12",
      "insight": "Die Menschen staunten und lobten Gott. So etwas hatten sie noch nie gesehen!"
    }
  },
  {
    "id": "kinder",
    "title": "Kinder sind willkommen",
    "picture": "children",
    "sticker": "Jesus hat Zeit für Kinder",
    "discover": {
      "question": "Wer darf auch zu Jesus kommen?",
      "context": "Menschen bringen ihre Kinder zu Jesus. Einige seiner Freunde wollen sie wegschicken. Doch Jesus hält sie auf.",
      "answers": [
        {
          "text": "Auch die Kinder",
          "picture": "children"
        },
        {
          "text": "Nur Könige",
          "picture": "crown"
        },
        {
          "text": "Nur Leute mit viel Geld",
          "picture": "coins"
        }
      ],
      "correct": 0,
      "hint": "Du musst dafür nicht erst groß sein.",
      "explanation": "Auch die Kinder dürfen kommen! Jesus sagt: Lasst die Kinder zu mir kommen.",
      "reference": "Markus 10,13–16",
      "insight": "Kinder sind Jesus wichtig. Auch du bist bei ihm willkommen."
    },
    "detective": {
      "question": "Was tat Jesus mit den Kindern?",
      "context": "Jesus möchte, dass die Kinder zu ihm kommen. Er nimmt sich Zeit für sie. Niemand soll sie wegschicken.",
      "answers": [
        {
          "text": "Er schickte sie weg",
          "picture": "runner"
        },
        {
          "text": "Er schenkte ihnen Münzen",
          "picture": "coins"
        },
        {
          "text": "Er nahm sie in die Arme und segnete sie",
          "picture": "children"
        }
      ],
      "correct": 2,
      "hint": "Jesus zeigt ihnen, dass sie ihm wichtig sind.",
      "explanation": "Jesus nahm die Kinder in die Arme und segnete sie. Er legte ihnen die Hände auf.",
      "reference": "Markus 10,13–16",
      "insight": "Segnen heißt: Einem Menschen Gottes Gutes zusprechen. Die Kinder mussten dafür nichts leisten."
    }
  }
];

export const CLUB_MAP_SIZE = 6;
export function clubMapStations(step: number) {
  const start=Math.floor(Math.min(step,CLUB_STATIONS.length-1)/CLUB_MAP_SIZE)*CLUB_MAP_SIZE;
  return CLUB_STATIONS.slice(start,start+CLUB_MAP_SIZE).map((station,index)=>({station,index:start+index}));
}

export interface ClubGame {
  version: 2; level: ClubLevel; step: number; phase: 'map'|'question'|'reveal'|'finished';
  stars: number[]; wrong: number[]; hinted: boolean;
}
export type ClubAction = {type:'start'}|{type:'answer';index:number}|{type:'hint'}|{type:'next'};
export const freshClubGame = (level: ClubLevel = 'discover'): ClubGame => ({version:2,level,step:0,phase:'map',stars:[],wrong:[],hinted:false});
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
/** Validate storage and keep progress from the first six-story version. */
export function readClubGame(raw: string|null): ClubGame|null {
  try {
    const g=JSON.parse(raw || 'null');
    if(!g || ![1,2].includes(g.version) || !['discover','detective'].includes(g.level) || !Number.isInteger(g.step) || !['map','question','reveal','finished'].includes(g.phase) || !Array.isArray(g.stars) || !g.stars.every((v:unknown)=>Number.isInteger(v) && Number(v)>=1 && Number(v)<=3) || !Array.isArray(g.wrong) || !g.wrong.every((v:unknown)=>Number.isInteger(v) && Number(v)>=0 && Number(v)<3) || new Set(g.wrong).size!==g.wrong.length || g.wrong.length>2 || typeof g.hinted!=='boolean') return null;
    const limit=g.version===1?6:CLUB_STATIONS.length;
    if(g.step<0 || g.step>limit || (g.phase==='finished' ? g.step!==limit || g.stars.length!==limit : g.step>=limit || g.stars.length!==g.step+(g.phase==='reveal'?1:0))) return null;
    if(g.phase!=='finished' && g.wrong.includes(clubRiddle(g).correct)) return null;
    return {...g,version:2,phase:g.version===1 && g.phase==='finished'?'map':g.phase};
  } catch { return null; }
}
