import { CLUB_STATIONS } from './kids-club';

export const PUZZLE_LEVELS = {
  easy: { label:'Leicht', columns:2, rows:2 },
  medium: { label:'Mittel', columns:3, rows:2 },
  tricky: { label:'Knifflig', columns:4, rows:3 },
} as const;
export type PuzzleLevel = keyof typeof PUZZLE_LEVELS;
export interface PuzzleBoard { order:number[]; placed:number[]; completed:boolean }
export interface PuzzleGame { version:1; level:PuzzleLevel; story:number|null; boards:Record<string,PuzzleBoard> }
export type PuzzleAction = {type:'start';story:number;level:PuzzleLevel}|{type:'place';piece:number;slot:number}|{type:'help';piece?:number};
export const freshPuzzleGame=():PuzzleGame=>({version:1,level:'easy',story:null,boards:{}});
export const puzzleCount=(level:PuzzleLevel)=>PUZZLE_LEVELS[level].columns*PUZZLE_LEVELS[level].rows;
export const puzzleKey=(level:PuzzleLevel,story:number)=>level+':'+story;
export const puzzleBoard=(game:PuzzleGame)=>game.story===null?undefined:game.boards[puzzleKey(game.level,game.story)];
export const completedPuzzles=(game:PuzzleGame,level:PuzzleLevel)=>CLUB_STATIONS.filter((_,i)=>game.boards[puzzleKey(level,i)]?.completed).length;

export function updatePuzzle(game:PuzzleGame,action:PuzzleAction,random:()=>number=Math.random):PuzzleGame {
  if(action.type==='start'){
    if(!Object.hasOwn(PUZZLE_LEVELS,action.level)||!Number.isInteger(action.story)||action.story<0||action.story>=CLUB_STATIONS.length)return game;
    const key=puzzleKey(action.level,action.story), old=game.boards[key], count=puzzleCount(action.level);
    if(old&&old.placed.length<count)return {...game,level:action.level,story:action.story};
    const order=Array.from({length:count},(_,i)=>i);
    for(let i=count-1;i>0;i--){const j=Math.floor(random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
    if(order.every((v,i)=>v===i))order.push(order.shift()!);
    return {...game,level:action.level,story:action.story,boards:{...game.boards,[key]:{order,placed:[],completed:old?.completed??false}}};
  }
  const board=puzzleBoard(game),count=puzzleCount(game.level);
  if(!board||board.placed.length===count)return game;
  if(action.type==='help'){
    const chosen=action.piece;
    const piece=typeof chosen==='number'&&Number.isInteger(chosen)&&chosen>=0&&chosen<count&&!board.placed.includes(chosen)?chosen:board.order.find(p=>!board.placed.includes(p))!;
    return updatePuzzle(game,{type:'place',piece,slot:piece});
  }
  if(action.piece!==action.slot||!Number.isInteger(action.piece)||action.piece<0||action.piece>=count||board.placed.includes(action.piece))return game;
  const placed=[...board.placed,action.piece];
  return {...game,boards:{...game.boards,[puzzleKey(game.level,game.story!)]:{...board,placed,completed:board.completed||placed.length===count}}};
}

/** A separate, bounded save preserves all picture and difficulty combinations. */
export function readPuzzleGame(raw:string|null):PuzzleGame|null {
  try{
    const g=JSON.parse(raw||'null');
    if(!g||g.version!==1||!Object.hasOwn(PUZZLE_LEVELS,g.level)||!(g.story===null||Number.isInteger(g.story)&&g.story>=0&&g.story<CLUB_STATIONS.length)||!g.boards||typeof g.boards!=='object'||Array.isArray(g.boards)||Object.keys(g.boards).length>CLUB_STATIONS.length*3)return null;
    for(const [key,b] of Object.entries(g.boards) as [string,PuzzleBoard][]){
      const match=key.match(/^(easy|medium|tricky):(0|[1-9]\d*)$/);
      if(!match||Number(match[2])>=CLUB_STATIONS.length||!b||typeof b.completed!=='boolean')return null;
      const count=puzzleCount(match[1] as PuzzleLevel);
      if(!Array.isArray(b.order)||b.order.length!==count||new Set(b.order).size!==count||!b.order.every(v=>Number.isInteger(v)&&v>=0&&v<count)||!Array.isArray(b.placed)||new Set(b.placed).size!==b.placed.length||!b.placed.every(v=>Number.isInteger(v)&&v>=0&&v<count)||b.placed.length===count&&!b.completed)return null;
    }
    if(g.story!==null&&!puzzleBoard(g))return null;
    return g;
  }catch{return null;}
}
