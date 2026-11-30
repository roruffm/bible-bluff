import { freshPaintGame, freshPaintSession, readPaintGame, updatePaint } from '../src/shared/kids-club-paint';
import { describe, expect, it } from 'vitest';
import { freshClubGame, readClubGame, clubRiddle, updateClubGame } from '../src/shared/kids-club';
import { freshPuzzleGame, readPuzzleGame, updatePuzzle, type PuzzleLevel } from '../src/shared/kids-club-puzzle';
import { CLUB_STORAGE, resetClubProgress } from '../src/shared/kids-club-storage';
import { freshClubStories, readClubStories, updateClubStories } from '../src/shared/kids-club-stories';

function savedProgress(){
  let quiz=updateClubGame(freshClubGame('detective'),{type:'start'});
  quiz=updateClubGame(quiz,{type:'answer',index:clubRiddle(quiz).correct});
  let puzzle=freshPuzzleGame();
  for(const level of ['easy','medium','tricky'] as PuzzleLevel[]){
    puzzle=updatePuzzle(puzzle,{type:'start',story:0,level},()=>0);
    const count=level==='easy'?4:level==='medium'?6:12;
    for(let i=0;i<count;i++)puzzle=updatePuzzle(puzzle,{type:'help'});
    puzzle=updatePuzzle(puzzle,{type:'start',story:1,level},()=>0);
    puzzle=updatePuzzle(puzzle,{type:'help'});
  }
  let stories=updateClubStories(freshClubStories(),{type:'start',story:11});
  stories=updateClubStories(stories,{type:'hint'});
  let paint=updatePaint(freshPaintSession(freshPaintGame()),{type:'open',story:'schaf'});
  paint=updatePaint(paint,{type:'color',area:1,color:'#eb6060'});
  return new Map([[CLUB_STORAGE.paint,JSON.stringify(paint.game)],[CLUB_STORAGE.quiz,JSON.stringify(quiz)],[CLUB_STORAGE.puzzle,JSON.stringify(puzzle)],[CLUB_STORAGE.stories,JSON.stringify(stories)],[CLUB_STORAGE.mode,'puzzle'],['other-game-score','42'],['language','en']]);
}
function memory(values:Map<string,string>){return {getItem:(key:string)=>values.get(key)??null,setItem:(key:string,value:string)=>{values.set(key,value);},removeItem:(key:string)=>{values.delete(key);}};}

describe('a fresh Kids Club session for the next child',()=>{
  it('clears earned quiz cards and every puzzle difficulty without touching other saved games',()=>{
    const values=savedProgress();
    expect(resetClubProgress(memory(values),'next-child')).toBe(true);
    expect(readClubGame(values.get(CLUB_STORAGE.quiz)!)).toEqual(freshClubGame());
    expect(readPuzzleGame(values.get(CLUB_STORAGE.puzzle)!)).toEqual(freshPuzzleGame());
    expect(readClubStories(values.get(CLUB_STORAGE.stories)!)).toEqual(freshClubStories());
    expect(readPaintGame(values.get(CLUB_STORAGE.paint)!)).toEqual(freshPaintGame());
    expect(values.get(CLUB_STORAGE.mode)).toBe('quiz');
    expect(values.get(CLUB_STORAGE.reset)).toBe('next-child');
    expect(values.get('other-game-score')).toBe('42');expect(values.get('language')).toBe('en');
  });
  it('notifies other tabs only after both fresh saves and the default mode have been written',()=>{
    const values=savedProgress(),storage=memory(values);let notified=false;
    expect(resetClubProgress({...storage,setItem:(key,value)=>{
      if(key===CLUB_STORAGE.reset){
        expect(readClubGame(values.get(CLUB_STORAGE.quiz)!)).toEqual(freshClubGame());
        expect(readPuzzleGame(values.get(CLUB_STORAGE.puzzle)!)).toEqual(freshPuzzleGame());
        expect(readClubStories(values.get(CLUB_STORAGE.stories)!)).toEqual(freshClubStories());
    expect(readPaintGame(values.get(CLUB_STORAGE.paint)!)).toEqual(freshPaintGame());
        expect(values.get(CLUB_STORAGE.mode)).toBe('quiz');notified=true;
      }
      storage.setItem(key,value);
    }},'notification')).toBe(true);
    expect(notified).toBe(true);
  });
  it('restores the previous child’s saves when a storage write fails halfway through',()=>{
    const values=savedProgress(),before=new Map(values),storage=memory(values);let fail=true;
    const result=resetClubProgress({...storage,setItem:(key,value)=>{
      if(key===CLUB_STORAGE.mode&&fail){fail=false;throw new Error('Storage unavailable');}
      storage.setItem(key,value);
    }},'failed-reset');
    expect(result).toBe(false);expect(values).toEqual(before);
  });
  it('leaves everything intact when storage cannot be read',()=>{
    const values=savedProgress(),before=new Map(values);
    expect(resetClubProgress({...memory(values),getItem:()=>{throw new Error('Storage blocked');}},'blocked')).toBe(false);
    expect(values).toEqual(before);
  });
});
