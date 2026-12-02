import { useEffect, useRef, useState } from 'preact/hooks';
import { CLUB_STATIONS } from '../../shared/kids-club';
import { CLUB_MAP_PLACES, clubMapLayout, clubMapSprite, type ClubMapNode, type ClubMapLand } from '../../shared/kids-club-map';
import { ClubSheep } from './ClubSheep';
import { Icon, Stars } from './KidsClubUi';
import type { ClubMapDevice } from '../lib/use-club-map-layout';
import '../screens/club-adventure-map.css';

/** Scenery is softer than the outlined story figures and gold play signs. */
function PlaceScenery({node,land,rows}:{node:ClubMapNode;land:ClubMapLand;rows:number}){
  const scale=rows>2?.66:rows===1?.85:1;
  return <g transform={`translate(${node.x*10} ${node.y*7}) scale(${scale})`} stroke-linejoin="round" stroke-linecap="round">
    {land==='water'?<><ellipse cx="0" cy="60" rx="173" ry="70" fill="#add9eb"/><g fill="none" stroke="#e9f8fa" stroke-width="6"><path d="M-157 73q17 8 34 0m-9 24q17 8 34 0M73 80q18 8 36 0m8-31q17 8 34 0"/></g></>
    :land==='cave'?<>
      <path d="M-206 120Q-194 22-152-46Q-126-113-77-120Q-46-178 5-153Q73-183 111-120Q175-86 204 120Z" fill="#e6cab2" stroke="#a99b8d" stroke-width="5"/>
      <path d="M-182 52Q-133-18-71-9Q-41-91 29-78Q71-24 137-34L183 82M-115-99l12 61m146-114 24 49m-214 40 43 23" fill="none" stroke="#bbab99" stroke-width="4"/>
      <path d="M-112 120V25Q-105-91-9-98Q93-99 110 25V120Z" fill="#6e6a76" stroke="#a99b8d" stroke-width="5"/>
      <path d="M-178 120q23-47 51 0m247 0q25-52 53 0" fill="#b5cea4" stroke="#92ad89" stroke-width="3"/>
    </>:land==='tree'?<>
      <path d="M-26 128-18-67H24L38 128Z" fill="#c79e7c" stroke="#a68e7e" stroke-width="5"/>
      <path d="M-165-8Q-190-79-118-99Q-117-171-44-146Q0-204 48-148Q129-169 141-99Q211-66 169-7Q104 27 61-1Q1 35-58 2Q-115 30-165-8Z" fill="#b7d59b" stroke="#95b78d" stroke-width="5"/>
      <path d="M-63 40 16 66 90 19" fill="none" stroke="#c79e7c" stroke-width="15"/>
    </>:land==='stable'?<>
      <path d="M-155 108V-81H155v189" fill="#eee1bb" stroke="#b5a58b" stroke-width="6"/><path d="m-184-73 184-102 184 102Z" fill="#d5b392" stroke="#b5a58b" stroke-width="6"/>
      <path d="M-119-62v168M119-62v168M-150-81l119 99m181-99L31 18" fill="none" stroke="#c3aa82" stroke-width="13"/>
      <path d="m0-128 8 18 19 3-14 14 3 19-16-9-16 9 3-19-14-14 19-3Z" fill="#f1d77d" stroke="#c3ad76" stroke-width="3"/>
    </>:land==='village'?<>
      <path d="M-166 120V-114h332v234Z" fill="#e8d5b1" stroke="#b3a28c" stroke-width="5"/><path d="M-185-111h370v30h-370Z" fill="#cfb38e" stroke="#b3a28c" stroke-width="4"/>
      <path d="M-120 120V23q0-60 54-60t54 60v97" fill="#bda78e"/><rect x="55" y="-35" width="64" height="59" rx="7" fill="#aecddb" stroke="#b3a28c" stroke-width="4"/>
    </>:<><ellipse cx="0" cy="86" rx="153" ry="34" fill="#b7d7a2"/><path d="M-145 105q-32-53-48-2m319 0q25-59 49-7" fill="#c8dcb3" stroke="#9db891" stroke-width="4"/></>}
  </g>;
}

export function ClubAdventureMap({start,end,columns,device,orientation,stars,current=0,onChoose,onTravel}:{
  start:number;end:number;columns:number;device:ClubMapDevice;orientation:'portrait'|'landscape';stars:readonly number[];current?:number;onChoose:(story:number)=>void;onTravel:()=>void;
}){
  const [position,setPosition]=useState(current),[travelling,setTravelling]=useState<number|null>(null);
  const timer=useRef<ReturnType<typeof setTimeout>>(),pending=useRef(false),choose=useRef(onChoose);
  choose.current=onChoose;
  useEffect(()=>{
    pending.current=false;setTravelling(null);setPosition(current);
    return()=>{clearTimeout(timer.current);pending.current=false;};
  },[start,end,columns,current,device,orientation]);
  const nodes=clubMapLayout(start,end,columns),rows=Math.max(1,Math.ceil(nodes.length/columns));
  const location=nodes.find(node=>node.index===position)??nodes[0],wide=columns===3&&nodes.length===6;
  const hasWater=nodes.some(node=>CLUB_MAP_PLACES[CLUB_STATIONS[node.index].id].land==='water');
  const route=nodes.map((node,i)=>{
    const x=node.signX*10,y=Math.min(94,node.signY-4)*7;
    if(!i)return `M ${x} ${y}`;
    const p=nodes[i-1];return `C ${p.signX*10} ${(p.signY-12)*7} ${x} ${(node.signY-12)*7} ${x} ${y}`;
  }).join(' ');
  function visit(index:number){
    if(pending.current)return;
    pending.current=true;onTravel();
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){choose.current(index);return;}
    setPosition(index);setTravelling(index);
    timer.current=setTimeout(()=>{pending.current=false;choose.current(index);},1050);
  }
  if(!location)return null;
  const sheepX=travelling===null?(columns===1?17:wide?61:columns===3?33:50):location.signX+(location.signX>50?-10:10);
  const sheepY=travelling===null?(columns===1?56:wide?20:columns===3?22:14):Math.min(88,location.signY-12);
  return <div data-map-device={device} data-map-orientation={orientation} class={'club-map'+(wide?' is-wide-world':'')+(travelling!==null?' is-travelling':'')} style={{'--map-columns':columns,'--map-rows':rows}} aria-label="Abenteuerkarte">
    <svg class="club-map-landscape" viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true">
      <rect width="1000" height="700" fill="#d8e9c2"/><path d="M0 0h1000v117Q776 47 574 121T0 85Z" fill="#c6e7ee"/>
      <path d="M0 76Q132-12 256 73T525 79T789 57T1000 93V163Q773 95 566 174T0 143Z" fill="#bdd5b2" stroke="#a6c4a0" stroke-width="3"/>
      <path d="M0 211Q112 104 239 174T472 194T755 144T1000 184V343Q809 248 611 302T259 323T0 357Z" fill="#cce1b6"/>
      <path d="M0 130Q89 136 151 215Q213 255 273 284Q379 307 306 393Q273 469 365 506Q526 536 626 545Q782 509 1000 563V700H0Z" fill={hasWater?'#add9eb':'#d0e3b8'} stroke={hasWater?'#a2cbd8':'#bfd5ac'} stroke-width="4"/>
      <path d={route} fill="none" stroke="#cfbd92" stroke-width="43" stroke-linecap="round"/><path d={route} fill="none" stroke="#f8e9bd" stroke-width="36" stroke-linecap="round"/>
      <g fill="#f6fbf2" stroke="#afcbd0" stroke-width="3"><path d="M70 53q-18-23 5-30 6-29 31-15 24-13 30 12 26 0 26 25Z"/><path d="M819 43q-13-19 6-24 7-22 26-9 20-9 25 12 20 0 19 21Z"/></g>
      {hasWater&&<g fill="none" stroke="#d5edf3" stroke-width="5" stroke-linecap="round"><path d="M27 358q14 6 28 0m-19 28q14 6 28 0M75 558q19 8 38 0m352 63q19 8 38 0m303 24q19 8 38 0"/></g>}
      <g fill="#bdcdbb" stroke="#a8b8aa" stroke-width="3"><path d="M346 592q-22-52-46 0Zm334 12q-23-54-47 0ZM49 168q-17-35-32 0Z"/></g>
      <g fill="#f2e5ad"><circle cx="466" cy="103" r="5"/><circle cx="478" cy="108" r="4"/><circle cx="908" cy="481" r="5"/></g>
      {nodes.map(node=><PlaceScenery key={node.index} node={node} land={CLUB_MAP_PLACES[CLUB_STATIONS[node.index].id].land} rows={rows}/>)}
    </svg>
    {nodes.map(node=>{
      const story=CLUB_STATIONS[node.index],place=CLUB_MAP_PLACES[story.id],earned=stars[node.index]??0,sprite=clubMapSprite(node.index),selected=travelling===node.index;
      return <div class={'club-map-stop'+(selected?' is-selected':'')} key={story.id} data-map-stop={story.id}>
        <div class="club-map-scene" style={{left:node.x+'%',top:node.y+'%'}} aria-hidden="true"><div class="club-map-scene-art" style={{backgroundImage:`url(${sprite.src})`,backgroundPosition:`${sprite.column*50}% ${sprite.row*100}%`}}/></div>
        <button type="button" class={'club-story-card club-map-place'+(earned?' is-collected':'')+(selected?' is-selected':'')}
          style={{left:node.signX+'%',top:`min(${node.signY}%, calc(100% - 48px))`}} data-map-story={story.id} onClick={()=>visit(node.index)}
          aria-label={story.title} aria-describedby={'club-map-status-'+story.id} aria-disabled={travelling!==null}>
          <span class="club-map-play" aria-hidden="true"><Icon name="play"/></span><b>{place.name}</b>
          {earned>0&&<span class="club-map-completed" aria-hidden="true"><Icon name="check"/></span>}
          <span id={'club-map-status-'+story.id} class="club-map-place-status">{earned?<><span class="club-map-sr">Bereits entdeckt. Erneut spielen. </span><Stars count={earned}/></>:<span class="club-map-sr">Geschichte spielen</span>}</span>
        </button>
      </div>;
    })}
    <div class={'club-map-traveller'+(travelling!==null?' is-hopping':'')} style={{left:sheepX+'%',top:sheepY+'%'}} data-map-travelling={travelling!==null}>
      <div class="club-map-hop" key={travelling}><ClubSheep mood={travelling!==null?'happy':'curious'} gesture={travelling!==null?'celebrate':'peek'} eventKey={position} interactive={travelling===null}/></div>
      <span class="club-map-sheep-name">Salomäh</span>
    </div>
    <span class="club-map-sr" role="status">{travelling!==null?'Salomäh hüpft zu „'+CLUB_MAP_PLACES[CLUB_STATIONS[travelling].id].name+'“.':''}</span>
  </div>;
}
