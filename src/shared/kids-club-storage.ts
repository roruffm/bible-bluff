import { freshPaintGame } from './kids-club-paint';
import { freshClubGame } from './kids-club';
import { freshPuzzleGame } from './kids-club-puzzle';
import { freshClubStories } from './kids-club-stories';

export const CLUB_STORAGE = {
  quiz:'biblebluff:kids-club:v1',
  puzzle:'biblebluff:kids-club:puzzle:v1',
  stories:'biblebluff:kids-club:stories:v1',
  paint:'biblebluff:kids-club:paint:v1',
  mode:'biblebluff:kids-club:mode:v1',
  reset:'biblebluff:kids-club:reset:v1',
} as const;
type ClubStorage = Pick<Storage,'getItem'|'setItem'|'removeItem'>;

/** Reset only this Club, and notify other open Club tabs after all saves are fresh. */
export function resetClubProgress(storage:ClubStorage,resetToken:string):boolean {
  const entries:[string,string][]=[
    [CLUB_STORAGE.puzzle,JSON.stringify(freshPuzzleGame())],
    [CLUB_STORAGE.paint,JSON.stringify(freshPaintGame())],
    [CLUB_STORAGE.quiz,JSON.stringify(freshClubGame())],
    [CLUB_STORAGE.stories,JSON.stringify(freshClubStories())],
    [CLUB_STORAGE.mode,'quiz'],
    [CLUB_STORAGE.reset,resetToken],
  ];
  let previous:[string,string|null][];
  try{previous=entries.map(([key])=>[key,storage.getItem(key)]);}catch{return false;}
  try{for(const [key,value] of entries)storage.setItem(key,value);return true;}
  catch{
    for(const [key,value] of previous){try{if(value===null)storage.removeItem(key);else storage.setItem(key,value);}catch{}}
    return false;
  }
}
