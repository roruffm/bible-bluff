/** Add the supplied recordings here. No synthetic speech or placeholder requests. */
export interface ClubAudioFile {
  src:string;
  /** Optional start times in seconds for spoken answers 1, 2 and 3 in a question clip. */
  answerStarts?:readonly [number,number,number];
}
/** The sheep is the sole Kids Club narrator. Add only its supplied recordings here.
 * Earlier Professor recordings are deliberately not registered or requested. */
export const CLUB_AUDIO_FILES:Readonly<Record<string,ClubAudioFile>> = {
  'club-welcome':{src:'/kids-club/audio/salomaeh/club-welcome-v1.mp3'},
  'club-greet-wool':{src:'/kids-club/audio/salomaeh/club-greet-wool-v1.mp3'},
  'club-greet-curious':{src:'/kids-club/audio/salomaeh/club-greet-curious-v1.mp3'},
  'club-greet-hello':{src:'/kids-club/audio/salomaeh/club-greet-hello-v1.mp3'},
  'club-question':{src:'/kids-club/audio/salomaeh/club-question-v1.mp3'},
  'club-choose-story':{src:'/kids-club/audio/salomaeh/club-choose-story-v1.mp3'},
  'club-puzzle-choose':{src:'/kids-club/audio/salomaeh/club-puzzle-choose-v2.mp3'},
  'club-paint-choose':{src:'/kids-club/audio/salomaeh/club-paint-choose-v2.mp3'},
  'club-paint-intro':{src:'/kids-club/audio/salomaeh/club-paint-intro-v1.mp3'},
  'club-puzzle-intro':{src:'/kids-club/audio/salomaeh/club-puzzle-intro-v1.mp3'},
};
