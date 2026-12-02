import { useEffect, useRef, useState } from 'preact/hooks';
import { CLUB_STATIONS } from '../../shared/kids-club';
import { CLUB_MAP_PLACES, clubMapLayout } from '../../shared/kids-club-map';
import { ClubPuzzlePicture } from './ClubPuzzlePicture';
import { ClubSheep } from './ClubSheep';
import { Icon, Stars } from './KidsClubUi';
import '../screens/club-adventure-map.css';

/** Illustrated story selection. The short hop is cancelled when leaving the map. */
export function ClubAdventureMap({start,end,columns,stars,current=0,onChoose,onTravel}:{
  start:number;end:number;columns:number;stars:readonly number[];current?:number;onChoose:(story:number)=>void;onTravel:()=>void;
}){
  const [position,setPosition]=useState(current),[travelling,setTravelling]=useState<number|null>(null);
  const timer=useRef<ReturnType<typeof setTimeout>>(),pending=useRef(false),choose=useRef(onChoose);
  choose.current=onChoose;
  useEffect(()=>{
    pending.current=false;setTravelling(null);setPosition(current);
    return()=>{clearTimeout(timer.current);pending.current=false;};
  },[start,end,columns,current]);
  const nodes=clubMapLayout(start,end,columns),rows=Math.max(1,Math.ceil(nodes.length/columns));
  const location=nodes.find(node=>node.index===position)??nodes[0];
  const route=nodes.map((node,i)=>{
    if(!i)return `M ${node.x*10} ${node.y*10}`;
    const previous=nodes[i-1];
    return `C ${previous.x*10} ${(previous.y+8)*10}, ${node.x*10} ${(node.y+8)*10}, ${node.x*10} ${node.y*10}`;
  }).join(' ');
  function visit(index:number){
    if(pending.current)return;
    pending.current=true;
    onTravel();
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){choose.current(index);return;}
    setPosition(index);setTravelling(index);
    timer.current=setTimeout(()=>{pending.current=false;choose.current(index);},950);
  }
  if(!location)return null;
  return <div class={'club-map'+(travelling!==null?' is-travelling':'')} style={{'--map-columns':columns,'--map-rows':rows}} aria-label="Abenteuerkarte">
    <svg class="club-map-landscape" viewBox="0 0 1000 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="club-map-ground" x2="0" y2="1"><stop stop-color="#e1f1d0"/><stop offset="1" stop-color="#c6e4b7"/></linearGradient>
        <linearGradient id="club-map-water" x2="1" y2="1"><stop stop-color="#8fd2db"/><stop offset="1" stop-color="#62b6c8"/></linearGradient>
        <g id="club-map-tree"><path d="M0 4v38" stroke="#99714c" stroke-width="8" stroke-linecap="round"/><path d="M-23 6Q-37-15-16-29Q-17-55 7-47Q30-52 28-29Q51-5 25 10Z" fill="#74a77e" stroke="#588870" stroke-width="3"/><path d="M-10-28q-8 9-4 18" fill="none" stroke="#a1c690" stroke-width="5" stroke-linecap="round"/></g>
      </defs>
      <rect width="1000" height="800" rx="34" fill="url(#club-map-ground)"/>
      <path d="M0 95Q170-15 350 82T710 75T1000 56V0H0Z" fill="#d3e6cf"/>
      <path d="m28 91 89-79 84 80 67-55 89 73" fill="#b1cebd" stroke="#9dbcae" stroke-width="3" stroke-linejoin="round"/>
      <path d="m88 39 29-27 30 29-21-5-12 8-11-8Z" fill="#f7faf0"/>
      <path d="M0 210Q160 135 277 213T575 218T1000 175V401Q774 299 569 354T166 347T0 400Z" fill="#cfe7bc"/>
      <path d="M1000 230Q862 311 939 429T872 609T1000 800" fill="none" stroke="#bee3d7" stroke-width="120"/>
      <path d="M1000 230Q862 311 939 429T872 609T1000 800" fill="none" stroke="url(#club-map-water)" stroke-width="91"/>
      <path d="m938 366 25-2m-42 14 29-2m-15 192 22-4m-48 18 27-4" stroke="#d7f0e9" stroke-width="5" stroke-linecap="round"/>
      <path d="M0 686Q210 557 413 674T777 690T1000 733V800H0Z" fill="#acd09f" opacity=".55"/>
      <g opacity=".9"><use href="#club-map-tree" x="46" y="170"/><use href="#club-map-tree" x="956" y="169"/><use href="#club-map-tree" x="52" y="506"/><use href="#club-map-tree" x="85" y="536"/><use href="#club-map-tree" x="811" y="751"/><use href="#club-map-tree" x="773" y="768"/></g>
      <g fill="#f5cb73" stroke="#73866b" stroke-width="2"><path d="M413 58V27l22-12 23 12v31Z"/><path d="m407 29 28-20 29 20" fill="#d99a7c"/><path d="M426 58V41q9-9 18 0v17" fill="#b28a60"/></g>
      <g fill="#f9f8e9" opacity=".9"><path d="M676 44q-16-19 2-28 2-22 21-12 18-10 23 9 23 0 20 20Z"/><path d="M870 74q-14-17 2-25 2-19 19-10 16-9 20 8 20 0 18 17Z"/></g>
      <g stroke="#6e9a73" stroke-width="3" stroke-linecap="round"><path d="m36 694 4-9 4 9m700-567 4-9 4 9m-45 588 4-9 4 9m-510 44 4-9 4 9"/></g>
      <g fill="#f7e6a0"><circle cx="68" cy="724" r="5"/><circle cx="80" cy="717" r="4"/><circle cx="836" cy="106" r="5"/><circle cx="849" cy="112" r="4"/><circle cx="694" cy="738" r="5"/></g>
    </svg>
    <span class="club-map-caption" aria-hidden="true">Eine Welt voller Geschichten</span>
    <svg class="club-map-trail" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true"><path d={route} fill="none" stroke="#b59d70" stroke-width="25" stroke-linecap="round"/><path d={route} fill="none" stroke="#f7e5b7" stroke-width="19" stroke-linecap="round"/><path d={route} fill="none" stroke="#caaf7c" stroke-width="2" stroke-dasharray="3 9"/></svg>
    {nodes.map(node=>{
      const story=CLUB_STATIONS[node.index],place=CLUB_MAP_PLACES[story.id],earned=stars[node.index]??0;
      return <button key={story.id} type="button" class={'club-story-card club-map-place land-'+place.land+(earned?' is-collected':'')+(location.index===node.index?' is-current':'')}
        style={{left:node.x+'%',top:node.y+'%'}} data-map-story={story.id} onClick={()=>visit(node.index)}
        aria-label={story.title} aria-describedby={'club-map-status-'+story.id} aria-current={location.index===node.index?'location':undefined} aria-disabled={travelling!==null}>
        <span class="club-map-place-art"><ClubPuzzlePicture storyId={story.id}/></span>
        <span class="club-map-place-name">{place.name}</span><b>{story.title}</b>
        <span id={'club-map-status-'+story.id} class="club-map-place-status">{earned?<><Icon name="check"/><span class="club-map-discovered">Entdeckt</span><Stars count={earned}/></>:<span>Hier entdecken</span>}</span>
      </button>;
    })}
    <div class={'club-map-traveller'+(travelling!==null?' is-hopping':'')} style={{left:location.x+'%',top:(location.y-27/rows)+'%'}} aria-hidden="true" data-map-travelling={travelling!==null}>
      <div class="club-map-hop" key={travelling}><ClubSheep mood={travelling!==null?'happy':'curious'} gesture={travelling!==null?'celebrate':'peek'} eventKey={position}/></div>
      <span class="club-map-sheep-name">Salomäh</span>
    </div>
    <span class="club-map-live" role="status">{travelling!==null?'Salomäh hüpft zu „'+CLUB_MAP_PLACES[CLUB_STATIONS[travelling].id].name+'“.':''}</span>
  </div>;
}
