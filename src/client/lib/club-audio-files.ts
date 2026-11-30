/** Add the supplied recordings here. No synthetic speech or placeholder requests. */
export interface ClubAudioFile {
  src:string;
  /** Optional start times in seconds for spoken answers 1, 2 and 3 in a question clip. */
  answerStarts?:readonly [number,number,number];
}
export const CLUB_AUDIO_FILES:Readonly<Record<string,ClubAudioFile>> = {
  'club-welcome': { src:'/kids-club/audio/club-welcome.mp3' },
  'club-choose-story': { src:'/kids-club/audio/club-choose-story.mp3' },
  'club-correct': { src:'/kids-club/audio/club-correct.mp3' },
  'club-choose-next': { src:'/kids-club/audio/club-choose-next.mp3' },
  'club-puzzle-intro': { src:'/kids-club/audio/club-puzzle-intro.mp3' },
  'club-puzzle-done': { src:'/kids-club/audio/club-puzzle-done.mp3' },
};
