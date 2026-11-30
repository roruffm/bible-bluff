import { describe, expect, it } from 'vitest';
import { CLUB_STATIONS } from '../src/shared/kids-club';
import { PUZZLE_LEVELS, completedPuzzles, freshPuzzleGame, puzzleBoard, puzzleCount, readPuzzleGame, updatePuzzle, type PuzzleLevel } from '../src/shared/kids-club-puzzle';

const levels=Object.keys(PUZZLE_LEVELS) as PuzzleLevel[];
describe('Kids Club picture puzzles',()=>{
  it.each(levels)('can solve every picture in %s with shuffled, unique pieces and restore each step',level=>{
    let game=freshPuzzleGame();
    for(let story=0;story<CLUB_STATIONS.length;story++){
      game=updatePuzzle(game,{type:'start',story,level},()=>0);
      const order=puzzleBoard(game)!.order;
      expect([...order].sort((a,b)=>a-b)).toEqual(Array.from({length:puzzleCount(level)},(_,i)=>i));
      expect(order.some((piece,slot)=>piece!==slot)).toBe(true);
      for(const piece of order){
        game=updatePuzzle(game,{type:'place',piece,slot:piece});
        expect(readPuzzleGame(JSON.stringify(game))).toEqual(game);
      }
      expect(puzzleBoard(game)!.completed).toBe(true);
      expect(completedPuzzles(game,level)).toBe(story+1);
      expect(updatePuzzle(game,{type:'help'})).toBe(game);
    }
    expect(completedPuzzles(game,level)).toBe(CLUB_STATIONS.length);
  });
  it('keeps a selected piece available after a wrong placement and ignores invalid and repeated drops',()=>{
    let game=updatePuzzle(freshPuzzleGame(),{type:'start',story:0,level:'easy'},()=>0);
    for(const action of [{type:'place',piece:0,slot:1},{type:'place',piece:NaN,slot:NaN},{type:'place',piece:-1,slot:-1},{type:'place',piece:4,slot:4}] as const)expect(updatePuzzle(game,action)).toBe(game);
    game=updatePuzzle(game,{type:'place',piece:0,slot:0});
    expect(updatePuzzle(game,{type:'place',piece:0,slot:0})).toBe(game);
    expect(puzzleBoard(game)!.placed).toEqual([0]);
  });
  it('helps with the selected piece or the next available piece, including completion',()=>{
    let game=updatePuzzle(freshPuzzleGame(),{type:'start',story:0,level:'easy'},()=>0);
    game=updatePuzzle(game,{type:'help',piece:3});expect(puzzleBoard(game)!.placed).toEqual([3]);
    for(let i=0;i<3;i++)game=updatePuzzle(game,{type:'help',piece:3});
    expect(puzzleBoard(game)!.placed).toHaveLength(4);expect(completedPuzzles(game,'easy')).toBe(1);
  });
  it('resumes each picture and difficulty independently without losing other unfinished boards',()=>{
    let game=updatePuzzle(freshPuzzleGame(),{type:'start',story:0,level:'easy'},()=>0);
    game=updatePuzzle(game,{type:'place',piece:0,slot:0});const easyBoard=puzzleBoard(game);
    game=updatePuzzle(game,{type:'start',story:0,level:'tricky'},()=>0);
    game=updatePuzzle(game,{type:'place',piece:11,slot:11});const trickyBoard=puzzleBoard(game);
    game=updatePuzzle(game,{type:'start',story:1,level:'medium'},()=>0);
    game=updatePuzzle(game,{type:'start',story:0,level:'easy'},()=>0);
    expect(puzzleBoard(game)).toEqual(easyBoard);
    game=updatePuzzle(game,{type:'start',story:0,level:'tricky'},()=>0);
    expect(puzzleBoard(game)).toEqual(trickyBoard);expect(Object.keys(game.boards)).toHaveLength(3);
  });
  it('allows replay while retaining the earned completion mark',()=>{
    let game=updatePuzzle(freshPuzzleGame(),{type:'start',story:0,level:'easy'},()=>0);
    for(let i=0;i<4;i++)game=updatePuzzle(game,{type:'help'});
    game=updatePuzzle(game,{type:'start',story:0,level:'easy'},()=>0);
    expect(puzzleBoard(game)!.placed).toEqual([]);expect(completedPuzzles(game,'easy')).toBe(1);
    expect(readPuzzleGame(JSON.stringify(game))).toEqual(game);
  });
  it('validates an empty save and rejects malformed boards and out-of-range stories',()=>{
    expect(readPuzzleGame(JSON.stringify(freshPuzzleGame()))).toEqual(freshPuzzleGame());
    const valid=updatePuzzle(freshPuzzleGame(),{type:'start',story:0,level:'easy'},()=>0);
    const invalid=[null,'broken','{}',JSON.stringify({...valid,version:9}),JSON.stringify({...valid,story:99}),JSON.stringify({...valid,level:'toString'}),JSON.stringify({...valid,boards:{}}),JSON.stringify({...valid,boards:{'easy:0':{order:[0,0,2,3],placed:[],completed:false}}}),JSON.stringify({...valid,boards:{'easy:0':{order:[0,1,2,3],placed:[0,0],completed:false}}}),JSON.stringify({...valid,boards:{'easy:0':{order:[0,1,2,3],placed:[0,1,2,3],completed:false}}})];
    for(const raw of invalid)expect(readPuzzleGame(raw)).toBeNull();
  });
});
