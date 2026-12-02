import type { JSX } from 'preact';
import { useEffect, useId, useRef, useState } from 'preact/hooks';
import { SHEEP_TOUCH_LABELS, sheepTouchBag, sheepTouchGaze, type SheepTouchReaction } from '../../shared/kids-club-sheep';

export type SheepMood='welcome'|'curious'|'gentle'|'happy'|'listening'|'proud'|'playful'|'sniff'|'cozy';
export type SheepGesture='hello'|'wave'|'giggle'|'peek'|'think'|'encourage'|'celebrate'|'dance'|'paint'|'listen'|'nod'|'sniff'|'rest';
const HEAD='/kids-club/club-sheep-head-v1.webp';
const BODY='/kids-club/club-sheep-torso-v1.webp';
const LEFT_EAR='M 543 567 L 557 646 Q 525 821 416 926 Q 284 1012 190 931 Q 139 836 224 748 Z';
const RIGHT_EAR='M 1104 407 L 1180 396 Q 1282 477 1385 581 Q 1455 711 1352 755 Q 1241 784 1194 666 Z';

/** Plump pink legs, gently splayed toes and rounded hooves follow the story card.
 * The splay lives in the drawing so the existing hip animations stay independent. */
function Leg({x,floor,splay,far=false,fore=false,step='a'}:{x:number;floor:number;splay:number;far?:boolean;fore?:boolean;step?:'a'|'b'}){
  const half=far?28:34,left=x-half,right=x+half;
  const toeLeft=left+splay,toeRight=right+splay;
  const pink=far?'#dcb4b6':'#efc8c5',hoof=far?'#876f7a':'#a1838c';
  const outline=`M ${left} 580 Q ${x} 572 ${right} 580
    C ${right-3} 616 ${toeRight-3} ${floor-43} ${toeRight} ${floor-24}
    Q ${toeRight+3} ${floor-3} ${x+splay+12} ${floor}
    Q ${x+splay} ${floor+3} ${x+splay-12} ${floor}
    Q ${toeLeft-3} ${floor-3} ${toeLeft} ${floor-24}
    C ${toeLeft+2} ${floor-43} ${left+2} 616 ${left} 580 Z`;
  return <g class={'club-sheep-leg'+(far?' is-far':'')} stroke="#123947" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round">
    <g class={'club-sheep-hoof-pose step-'+step+(fore?' is-fore':'')} style={{transformOrigin:`${x}px 594px`}}>
      <path d={outline} fill={pink}/>
      <path d={`M ${toeLeft+1} ${floor-35} Q ${x+splay} ${floor-25} ${toeRight-1} ${floor-35}
        L ${toeRight} ${floor-24} Q ${toeRight+3} ${floor-3} ${x+splay+12} ${floor}
        Q ${x+splay} ${floor+3} ${x+splay-12} ${floor}
        Q ${toeLeft-3} ${floor-3} ${toeLeft} ${floor-24} Z`} fill={hoof}/>
    </g>
  </g>;
}

/** The existing storybook artwork is articulated at the neck and ear roots.
 * Quiet idle stays grounded; short reactions use the reserved space around the figure. */
export function ClubSheep({mood='gentle',gesture,puzzlePiece=false,eventKey='',interactive=true}:{mood?:SheepMood;gesture?:SheepGesture;puzzlePiece?:boolean;eventKey?:string|number;interactive?:boolean}) {
  const id=useId(),[loaded,setLoaded]=useState(0),[failed,setFailed]=useState(false);
  const [touch,setTouch]=useState<{reaction:SheepTouchReaction;gaze:ReturnType<typeof sheepTouchGaze>}|null>(null);
  const touchTimer=useRef<ReturnType<typeof setTimeout>>(),touchBag=useRef<SheepTouchReaction[]>([]),lastTouch=useRef<SheepTouchReaction>();
  const touchedScene=useRef('');
  const history=useRef({key:'',variant:0,previous:new Map<string,number>()});
  const performanceKey=mood+':'+gesture+':'+eventKey;
  useEffect(()=>{
    clearTimeout(touchTimer.current);setTouch(null);
    return()=>clearTimeout(touchTimer.current);
  },[performanceKey,interactive]);
  function pet(event:JSX.TargetedMouseEvent<HTMLButtonElement>){
    event.stopPropagation();
    if(!interactive)return;
    const rect=event.currentTarget.getBoundingClientRect();
    const gaze=event.detail===0?sheepTouchGaze(.65,.4):sheepTouchGaze((event.clientX-rect.left)/rect.width,(event.clientY-rect.top)/rect.height);
    if(!touchBag.current.length)touchBag.current=sheepTouchBag(lastTouch.current);
    const reaction=touchBag.current.shift()!;
    lastTouch.current=reaction;touchedScene.current=performanceKey;
    clearTimeout(touchTimer.current);setTouch({reaction,gaze});
    touchTimer.current=setTimeout(()=>setTouch(null),1800);
  }
  if(history.current.key!==performanceKey){
    const family=gesture??mood,previous=history.current.previous.get(family);
    // A coprime step visits every one of twelve performances before repeating.
    const seed=Array.from(String(eventKey)).reduce((n,c)=>(n*33+c.charCodeAt(0))%12,0);
    history.current.variant=previous===undefined?seed:(previous+5)%12;
    history.current.previous.set(family,history.current.variant);history.current.key=performanceKey;
  }
  const variant=history.current.variant;
  const ready=(loaded&3)===3&&!failed;
  const markHead=()=>setLoaded(n=>n|1),markBody=()=>setLoaded(n=>n|2),fail=()=>setFailed(true);
  return <div class={'club-sheep sheep-'+mood+' motion-'+variant+(gesture?' gesture-'+gesture:'')+(ready?' has-puppet':'')+(touchedScene.current===performanceKey?' has-been-petted':'')+(touch?' is-touched touch-'+touch.reaction:'')}
    style={touch?{'--sheep-touch-x':touch.gaze.x+'px','--sheep-touch-y':touch.gaze.y+'px','--sheep-touch-tilt':touch.gaze.tilt+'deg','--sheep-touch-hop':touch.gaze.hop+'px'}:undefined}
    data-sheep-mood={mood} data-sheep-gesture={gesture} data-sheep-variant={variant} data-sheep-pose="all-fours" data-sheep-ready={ready} data-sheep-touch={touch?.reaction}>
    <span class="club-sheep-shadow"/>
    {!ready&&<img class="club-sheep-fallback" src="/kids-club/club-sheep-v1.webp" width="720" height="660" alt="" decoding="async"/>}
    {/* The higher head needs room above and beside the figure at the peak of a leap. */}
    <svg data-sheep-art class="club-sheep-picture" width="720" height="660" viewBox="-180 -550 1550 1380" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={id+'-ear-left'}><path d={LEFT_EAR}/></clipPath>
        <clipPath id={id+'-ear-right'}><path d={RIGHT_EAR}/></clipPath>
        <clipPath id={id+'-eye-left'}><ellipse cx="720.6" cy="674.8" rx="93.2" ry="87.8"/></clipPath>
        <clipPath id={id+'-eye-right'}><ellipse cx="1057.3" cy="592.4" rx="77" ry="87.8"/></clipPath>
        <clipPath id={id+'-curl'}><ellipse cx="870" cy="280" rx="135" ry="105"/></clipPath>
        <radialGradient id={id+'-pink-left'}><stop stop-color="#f3ced7"/><stop offset="1" stop-color="#f0c4d2"/></radialGradient>
        <radialGradient id={id+'-pink-right'}><stop stop-color="#f2c9d4"/><stop offset="1" stop-color="#efbfd0"/></radialGradient>
        <mask id={id+'-face'} maskUnits="userSpaceOnUse" x="0" y="0" width="1536" height="1024">
          <rect width="1536" height="1024" fill="white"/>
          <path d={LEFT_EAR} fill="black"/><path d={RIGHT_EAR} fill="black"/>
          <ellipse cx="720.6" cy="674.8" rx="92" ry="87" fill="black"/><ellipse cx="1057.3" cy="592.4" rx="76" ry="87" fill="black"/>
          <ellipse cx="870" cy="280" rx="135" ry="105" fill="black"/>
        </mask>
        <filter id={id+'-ground-blur'}><feGaussianBlur stdDeviation="8"/></filter>
        <filter id={id+'-clean-alpha'}><feComponentTransfer><feFuncA type="linear" slope="1.34" intercept="-.3"/></feComponentTransfer></filter>
      </defs>
      <g class="club-sheep-stage" key={performanceKey}>
      <ellipse class="club-sheep-ground-shadow" cx="480" cy="750" rx="240" ry="23" fill="#153e4b" opacity=".14" filter={'url(#'+id+'-ground-blur)'}/>
      <g class="club-sheep-hop">
        <g class="club-sheep-quadruped">
        {/* Far feet sit behind the nearer pair, as in the three-quarter story card. */}
        <Leg x={380} floor={705} splay={10} far step="a"/>
        <Leg x={662} floor={730} splay={18} far step="b"/>
        <Leg x={285} floor={730} splay={-23} step="b"/>
        <Leg x={535} floor={748} splay={10} fore step="a"/>
        <g transform="translate(0 20)">
        <g class="club-sheep-breathe"><svg data-sheep-art x="150" y="225" width="620" height="412" viewBox="226 171 1020 678" overflow="visible"><image href={BODY} width="1536" height="1024" filter={'url(#'+id+'-clean-alpha)'} onLoad={markBody} onError={fail}/></svg></g>
        <g class="club-sheep-touch-gaze"><g class="club-sheep-head-pose"><g class="club-sheep-head-idle">
          <svg data-sheep-art x="395" y="-5" width="575" height="422" viewBox="185 64 1227 901" overflow="visible">
            <ellipse cx="720.6" cy="674.8" rx="94" ry="89" fill={'url(#'+id+'-pink-left)'}/>
            <ellipse cx="1057.3" cy="592.4" rx="78" ry="89" fill={'url(#'+id+'-pink-right)'}/>
            <ellipse cx="870" cy="280" rx="136" ry="106" fill="#fff5e6"/>
            <image href={HEAD} width="1535" height="1024" mask={'url(#'+id+'-face)'} onLoad={markHead} onError={fail}/>
            <g clip-path={'url(#'+id+'-curl)'}><g class="club-sheep-curl"><image href={HEAD} width="1535" height="1024"/></g></g>
            <g class="club-sheep-ear club-sheep-ear-left"><image href={HEAD} width="1535" height="1024" clip-path={'url(#'+id+'-ear-left)'}/></g>
            <g class="club-sheep-ear club-sheep-ear-right"><image href={HEAD} width="1535" height="1024" clip-path={'url(#'+id+'-ear-right)'}/></g>
            <g class="club-sheep-eye club-sheep-eye-left"><image href={HEAD} width="1535" height="1024" clip-path={'url(#'+id+'-eye-left)'}/></g>
            <g class="club-sheep-eye club-sheep-eye-right"><image href={HEAD} width="1535" height="1024" clip-path={'url(#'+id+'-eye-right)'}/></g>
            <g class="club-sheep-lids" fill="none" stroke="#05293b" stroke-width="12" stroke-linecap="round"><path d="M 668 681 Q 719 721 773 665"/><path d="M 1017 602 Q 1057 628 1099 588"/></g>
            <path class="club-sheep-wink-lid" d="M 668 681 Q 719 721 773 665" fill="none" stroke="#05293b" stroke-width="12" stroke-linecap="round"/>
          </svg>
        </g></g></g>
        </g>
        </g>
      </g>
      {puzzlePiece&&<svg data-sheep-art class="club-sheep-sniff-piece" x="782" y="360" width="130" height="130" viewBox="-12 -12 124 124"><path d="M23 18H43C33-3 67-3 57 18H78Q86 18 86 26V43C109 33 109 67 86 57V78Q86 86 78 86H58C68 109 34 109 44 86H23Q15 86 15 78V59C-8 69-8 35 15 45V26Q15 18 23 18Z" fill="#cbb5e8" stroke="#123947" stroke-width="6" stroke-linejoin="round"/><path d="M27 29H37M27 40V60" stroke="#f1e7fc" stroke-width="6" stroke-linecap="round"/></svg>}
      <g class="club-sheep-sparks" fill="#e9b945"><path d="m 858 120 7 20 20 7-20 7-7 20-7-20-20-7 20-7Z"/><path d="m 174 233 6 15 15 6-15 6-6 15-6-15-15-6 15-6Z"/><path d="m 944 304 5 13 13 5-13 5-5 13-5-13-13-5 13-5Z"/><path d="m 345 112 6 16 16 6-16 6-6 16-6-16-16-6 16-6Z" fill="#b59cda"/><path d="m 137 445 5 12 12 5-12 5-5 12-5-12-12-5 12-5Z" fill="#83b9aa"/></g>
      <g class="club-sheep-dust" fill="#fff1db"><ellipse cx="262" cy="738" rx="25" ry="10"/><ellipse cx="545" cy="756" rx="28" ry="11"/></g>
      <g class="club-sheep-sneeze-puff" fill="#f5faf3" stroke="#9ab4ac" stroke-width="3"><circle cx="917" cy="321" r="11"/><circle cx="957" cy="302" r="17"/><circle cx="995" cy="329" r="13"/></g>
      <path class="club-sheep-heart" d="M275 260C247 224 220 269 275 301C330 269 303 224 275 260Z" fill="#eda5b7" stroke="#123947" stroke-width="5"/>
      </g>
    </svg>
    {interactive&&<button type="button" class="club-sheep-touch" aria-label="Salomäh streicheln" title="Streichle mich!" onClick={pet}/>}
    <span class="club-sheep-touch-status" role="status">{touch?SHEEP_TOUCH_LABELS[touch.reaction]:''}</span>
  </div>;
}
