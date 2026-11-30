import { CLUB_STATIONS, type ClubLevel } from './kids-club';

export interface ClubStoryBoard { wrong:number[]; hinted:boolean; earned:number; best:number }
export interface ClubStories {
  version:1; view:'journey'|'gallery'|'play'; level:ClubLevel; story:number|null;
  boards:Record<string,ClubStoryBoard>;
}
export type ClubStoryAction = {type:'journey'|'gallery'}|{type:'level';level:ClubLevel}|{type:'start';story:number}|{type:'answer';index:number}|{type:'hint'};
export const freshClubStories=():ClubStories=>({version:1,view:'journey',level:'discover',story:null,boards:{}});
export const clubStoryKey=(level:ClubLevel,story:number)=>level+':'+story;
export const clubStoryBoard=(game:ClubStories)=>game.story===null?undefined:game.boards[clubStoryKey(game.level,game.story)];
export const clubStoryStars=(game:ClubStories)=>CLUB_STATIONS.map((_,i)=>game.boards[clubStoryKey(game.level,i)]?.best??0);

/** Choosing a story never changes the separately saved, ordered journey. */
export function updateClubStories(game:ClubStories,action:ClubStoryAction):ClubStories {
  if(action.type==='journey'||action.type==='gallery')return {...game,view:action.type};
  if(action.type==='level')return ['discover','detective'].includes(action.level)?{...game,level:action.level,view:'gallery'}:game;
  if(action.type==='start'){
    if(!Number.isInteger(action.story)||action.story<0||action.story>=CLUB_STATIONS.length)return game;
    const key=clubStoryKey(game.level,action.story),old=game.boards[key];
    const board=old&&!old.earned?old:{wrong:[],hinted:false,earned:0,best:old?.best??0};
    return {...game,view:'play',story:action.story,boards:{...game.boards,[key]:board}};
  }
  const board=clubStoryBoard(game);
  if(game.view!=='play'||!board||board.earned)return game;
  let next:ClubStoryBoard;
  if(action.type==='hint')next={...board,hinted:true};
  else if(action.type==='answer'&&Number.isInteger(action.index)&&action.index>=0&&action.index<3&&!board.wrong.includes(action.index)){
    if(action.index!==CLUB_STATIONS[game.story!][game.level].correct)next={...board,wrong:[...board.wrong,action.index]};
    else {const earned=Math.max(1,3-board.wrong.length-(board.hinted?1:0));next={...board,earned,best:Math.max(board.best,earned)};}
  }else return game;
  return {...game,boards:{...game.boards,[clubStoryKey(game.level,game.story!)]:next}};
}

export function readClubStories(raw:string|null):ClubStories|null {
  try {
    const g=JSON.parse(raw||'null');
    if(!g||g.version!==1||!['journey','gallery','play'].includes(g.view)||!['discover','detective'].includes(g.level)||!(g.story===null||Number.isInteger(g.story)&&g.story>=0&&g.story<CLUB_STATIONS.length)||!g.boards||typeof g.boards!=='object'||Array.isArray(g.boards)||Object.keys(g.boards).length>CLUB_STATIONS.length*2)return null;
    for(const [key,b] of Object.entries(g.boards) as [string,ClubStoryBoard][]){
      const match=key.match(/^(discover|detective):(0|[1-9]\d*)$/);
      if(!match||Number(match[2])>=CLUB_STATIONS.length||!b||!Array.isArray(b.wrong)||b.wrong.length>2||new Set(b.wrong).size!==b.wrong.length||!b.wrong.every(v=>Number.isInteger(v)&&v>=0&&v<3)||typeof b.hinted!=='boolean'||![b.earned,b.best].every(v=>Number.isInteger(v)&&v>=0&&v<=3)||b.best<b.earned)return null;
      if(b.wrong.includes(CLUB_STATIONS[Number(match[2])][match[1] as ClubLevel].correct)||b.earned>0&&b.earned!==Math.max(1,3-b.wrong.length-(b.hinted?1:0)))return null;
    }
    if(g.view==='play'&&!clubStoryBoard(g))return null;
    return g;
  }catch{return null;}
}
