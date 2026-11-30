import { CLUB_STATIONS } from './kids-club';

export const PAINT_COLORS = [
  {name:'Rot',value:'#eb6060'}, {name:'Rosa',value:'#f2a5c4'},
  {name:'Orange',value:'#f4a442'}, {name:'Gelb',value:'#f6d85b'},
  {name:'Hellgrün',value:'#91cb68'}, {name:'Dunkelgrün',value:'#3c9265'},
  {name:'Hellblau',value:'#72bced'}, {name:'Dunkelblau',value:'#526cb3'},
  {name:'Lila',value:'#b18ad4'}, {name:'Braun',value:'#ab7953'},
  {name:'Sand',value:'#efcda3'}, {name:'Radierer',value:'#ffffff'},
] as const;
export type PaintFills=Readonly<Record<string,string>>;
export interface PaintPage { fills:PaintFills; preview?:string }
export interface PaintGame { version:1; story:string|null; pages:Record<string,PaintPage> }
export interface PaintSession { game:PaintGame; past:PaintFills[]; future:PaintFills[] }
export const EMPTY_PAINT:PaintFills=Object.freeze({});
const stories=new Set(CLUB_STATIONS.map(s=>s.id));
const colors=new Set<string>(PAINT_COLORS.map(c=>c.value));
const validArea=(key:string)=>/^[1-9]\d{0,3}$/.test(key)&&Number(key)<=8192;
const validPreview=(value:unknown):value is string=>typeof value==='string'&&value.length<=100000&&/^data:image\/webp;base64,[A-Za-z0-9+/]+=*$/.test(value);
export const freshPaintGame=():PaintGame=>({version:1,story:null,pages:{}});
export const freshPaintSession=(game:PaintGame):PaintSession=>({game,past:[],future:[]});
export const currentPaint=(game:PaintGame):PaintFills=>game.story?game.pages[game.story]?.fills??EMPTY_PAINT:EMPTY_PAINT;
export type PaintAction = {type:'open';story:string}|{type:'gallery'}|{type:'color';area:number;color:string}|{type:'undo'}|{type:'redo'}|{type:'clear'}|{type:'preview';story:string;signature:string;image:string};

/** Only the chosen connected area changes. The white swatch removes its color. */
export function colorPaintArea(fills:PaintFills,area:number,color:string):PaintFills {
  if(!Number.isInteger(area)||!validArea(String(area))||!colors.has(color))return fills;
  const key=String(area),previous=fills[key]??'#ffffff';
  if(previous===color)return fills;
  const next={...fills};if(color==='#ffffff')delete next[key];else next[key]=color;
  return next;
}
function replaceFills(state:PaintSession,fills:PaintFills):PaintGame {
  const story=state.game.story!;
  return {...state.game,pages:{...state.game.pages,[story]:{fills}}};
}
export function updatePaint(state:PaintSession,action:PaintAction):PaintSession {
  const fills=currentPaint(state.game);
  if(action.type==='open')return stories.has(action.story)?{game:{...state.game,story:action.story},past:[],future:[]}:state;
  if(action.type==='gallery')return {game:{...state.game,story:null},past:[],future:[]};
  if(!state.game.story)return state;
  if(action.type==='preview'){
    if(action.story!==state.game.story||action.signature!==JSON.stringify(fills)||!validPreview(action.image)||state.game.pages[action.story]?.preview===action.image)return state;
    return {...state,game:{...state.game,pages:{...state.game.pages,[action.story]:{fills,preview:action.image}}}};
  }
  if(action.type==='undo'){
    if(!state.past.length)return state;
    return {game:replaceFills(state,state.past[state.past.length-1]),past:state.past.slice(0,-1),future:[fills,...state.future].slice(0,50)};
  }
  if(action.type==='redo'){
    if(!state.future.length)return state;
    return {game:replaceFills(state,state.future[0]),past:[...state.past,fills].slice(-50),future:state.future.slice(1)};
  }
  const next=action.type==='clear'?(Object.keys(fills).length?EMPTY_PAINT:fills):colorPaintArea(fills,action.area,action.color);
  if(next===fills)return state;
  return {game:replaceFills(state,next),past:[...state.past,fills].slice(-50),future:[]};
}
export function readPaintGame(raw:string|null):PaintGame|null {
  try{
    if(!raw||raw.length>2000000)return null;
    const game=JSON.parse(raw);
    if(game?.version!==1||!(game.story===null||stories.has(game.story))||!game.pages||typeof game.pages!=='object'||Array.isArray(game.pages)||Object.keys(game.pages).length>stories.size)return null;
    for(const [story,page] of Object.entries(game.pages) as [string,PaintPage][]){
      if(!stories.has(story)||!page||typeof page!=='object'||!page.fills||typeof page.fills!=='object'||Array.isArray(page.fills)||Object.keys(page.fills).length>8192)return null;
      if(!Object.entries(page.fills).every(([area,color])=>validArea(area)&&colors.has(color)&&color!=='#ffffff'))return null;
      if(page.preview!==undefined&&!validPreview(page.preview))return null;
    }
    return game;
  }catch{return null;}
}
