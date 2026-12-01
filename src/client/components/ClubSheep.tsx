import { useId, useState } from 'preact/hooks';

export type SheepMood='welcome'|'curious'|'gentle'|'happy'|'listening'|'proud'|'playful'|'sniff'|'cozy';
export type SheepGesture='hello'|'wave'|'giggle'|'peek'|'think'|'encourage'|'celebrate'|'dance'|'paint'|'listen'|'nod'|'sniff'|'rest';
const HEAD='/kids-club/club-sheep-head-v1.webp';
const BODY='/kids-club/club-sheep-torso-v1.webp';
const LEFT_EAR='M 543 567 L 557 646 Q 525 821 416 926 Q 284 1012 190 931 Q 139 836 224 748 Z';
const RIGHT_EAR='M 1104 407 L 1180 396 Q 1282 477 1385 581 Q 1455 711 1352 755 Q 1241 784 1194 666 Z';

/** Short cream legs and small rounded grey hooves match the sheep story card. */
function Leg({x,far=false,fore=false}:{x:number;far?:boolean;fore?:boolean}){
  const half=far?22:26,left=x-half,right=x+half,floor=far?684:696;
  const cream=far?'#ede3ce':'#fff5df',hoof=far?'#918b9f':'#ada5b9';
  return <g class={'club-sheep-leg'+(far?' is-far':'')} stroke="#123947" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round">
    <g class={'club-sheep-hoof-pose'+(fore?' is-fore':'')} style={{transformOrigin:`${x}px 594px`}}>
    <path d={`M ${left} 582 Q ${x} 574 ${right} 582 L ${right-2} ${floor-16} Q ${right-2} ${floor} ${x+8} ${floor} H ${x-8} Q ${left+2} ${floor} ${left+2} ${floor-16} Z`} fill={cream}/>
    <path d={`M ${left+2} ${floor-25} Q ${x} ${floor-18} ${right-2} ${floor-25} V ${floor-16} Q ${right-2} ${floor} ${x+8} ${floor} H ${x-8} Q ${left+2} ${floor} ${left+2} ${floor-16} Z`} fill={hoof}/>
    </g>
  </g>;
}

/** The existing storybook artwork is articulated at the neck and ear roots.
 * Feet stay planted during idle breathing; only a deliberate joy hop lifts them. */
export function ClubSheep({mood='gentle',gesture,puzzlePiece=false,eventKey=''}:{mood?:SheepMood;gesture?:SheepGesture;puzzlePiece?:boolean;eventKey?:string|number}) {
  const id=useId(),[loaded,setLoaded]=useState(0),[failed,setFailed]=useState(false);
  const ready=loaded===3&&!failed;
  // Stable variation keeps repeated successes different without random renders or timers.
  const variant=Array.from(String(eventKey)).reduce((n,c)=>(n*31+c.charCodeAt(0))%3,0);
  const markHead=()=>setLoaded(n=>n|1),markBody=()=>setLoaded(n=>n|2),fail=()=>setFailed(true);
  return <div class={'club-sheep sheep-'+mood+' motion-'+variant+(gesture?' gesture-'+gesture:'')+(ready?' has-puppet':'')} data-sheep-mood={mood} data-sheep-gesture={gesture} data-sheep-variant={variant} data-sheep-ready={ready}>
    <span class="club-sheep-shadow"/>
    {!ready&&<img class="club-sheep-fallback" src="/kids-club/club-sheep-v1.webp" width="720" height="660" alt="" decoding="async"/>}
    <svg data-sheep-art class="club-sheep-picture" width="720" height="660" viewBox="35 85 980 680" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={id+'-ear-left'}><path d={LEFT_EAR}/></clipPath>
        <clipPath id={id+'-ear-right'}><path d={RIGHT_EAR}/></clipPath>
        <clipPath id={id+'-eye-left'}><ellipse cx="720.6" cy="674.8" rx="93.2" ry="87.8"/></clipPath>
        <clipPath id={id+'-eye-right'}><ellipse cx="1057.3" cy="592.4" rx="77" ry="87.8"/></clipPath>
        <radialGradient id={id+'-pink-left'}><stop stop-color="#f3ced7"/><stop offset="1" stop-color="#f0c4d2"/></radialGradient>
        <radialGradient id={id+'-pink-right'}><stop stop-color="#f2c9d4"/><stop offset="1" stop-color="#efbfd0"/></radialGradient>
        <mask id={id+'-face'} maskUnits="userSpaceOnUse" x="0" y="0" width="1536" height="1024">
          <rect width="1536" height="1024" fill="white"/>
          <path d={LEFT_EAR} fill="black"/><path d={RIGHT_EAR} fill="black"/>
          <ellipse cx="720.6" cy="674.8" rx="92" ry="87" fill="black"/><ellipse cx="1057.3" cy="592.4" rx="76" ry="87" fill="black"/>
        </mask>
        <filter id={id+'-ground-blur'}><feGaussianBlur stdDeviation="8"/></filter>
        <filter id={id+'-clean-alpha'}><feComponentTransfer><feFuncA type="linear" slope="1.34" intercept="-.3"/></feComponentTransfer></filter>
      </defs>
      <ellipse cx="490" cy="704" rx="240" ry="17" fill="#153e4b" opacity=".14" filter={'url(#'+id+'-ground-blur)'}/>
      <g class="club-sheep-hop" key={mood+':'+gesture+':'+eventKey}>
        <Leg x={310} far/><Leg x={625} far/><Leg x={378}/><Leg x={700} fore/>
        <g transform="translate(0 20)">
        <g class="club-sheep-breathe"><svg data-sheep-art x="102.5" y="197" width="665" height="442" viewBox="226 171 1020 678" overflow="visible"><image href={BODY} width="1536" height="1024" filter={'url(#'+id+'-clean-alpha)'} onLoad={markBody} onError={fail}/></svg></g>
        <g class="club-sheep-head-pose"><g class="club-sheep-head-idle">
          <svg data-sheep-art x="436" y="147" width="530" height="389" viewBox="185 64 1227 901" overflow="visible">
            <ellipse cx="720.6" cy="674.8" rx="94" ry="89" fill={'url(#'+id+'-pink-left)'}/>
            <ellipse cx="1057.3" cy="592.4" rx="78" ry="89" fill={'url(#'+id+'-pink-right)'}/>
            <image href={HEAD} width="1535" height="1024" mask={'url(#'+id+'-face)'} onLoad={markHead} onError={fail}/>
            <g class="club-sheep-curl" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M840 163C814 127 835 77 875 82C925 87 927 142 892 145C863 148 853 115 874 108C889 103 900 117 893 124" stroke="#123947" stroke-width="28"/><path d="M840 163C814 127 835 77 875 82C925 87 927 142 892 145C863 148 853 115 874 108C889 103 900 117 893 124" stroke="#fff1db" stroke-width="17"/></g>
            <g class="club-sheep-ear club-sheep-ear-left"><image href={HEAD} width="1535" height="1024" clip-path={'url(#'+id+'-ear-left)'}/></g>
            <g class="club-sheep-ear club-sheep-ear-right"><image href={HEAD} width="1535" height="1024" clip-path={'url(#'+id+'-ear-right)'}/></g>
            <g class="club-sheep-eye club-sheep-eye-left"><image href={HEAD} width="1535" height="1024" clip-path={'url(#'+id+'-eye-left)'}/></g>
            <g class="club-sheep-eye club-sheep-eye-right"><image href={HEAD} width="1535" height="1024" clip-path={'url(#'+id+'-eye-right)'}/></g>
            <g class="club-sheep-lids" fill="none" stroke="#05293b" stroke-width="12" stroke-linecap="round"><path d="M 668 681 Q 719 721 773 665"/><path d="M 1017 602 Q 1057 628 1099 588"/></g>
          </svg>
        </g></g>
        </g>
      </g>
      {puzzlePiece&&<svg data-sheep-art class="club-sheep-sniff-piece" x="795" y="490" width="130" height="130" viewBox="-12 -12 124 124"><path d="M23 18H43C33-3 67-3 57 18H78Q86 18 86 26V43C109 33 109 67 86 57V78Q86 86 78 86H58C68 109 34 109 44 86H23Q15 86 15 78V59C-8 69-8 35 15 45V26Q15 18 23 18Z" fill="#cbb5e8" stroke="#123947" stroke-width="6" stroke-linejoin="round"/><path d="M27 29H37M27 40V60" stroke="#f1e7fc" stroke-width="6" stroke-linecap="round"/></svg>}
      <g class="club-sheep-sparks" fill="#e9b945"><path d="m 858 120 7 20 20 7-20 7-7 20-7-20-20-7 20-7Z"/><path d="m 174 233 6 15 15 6-15 6-6 15-6-15-15-6 15-6Z"/><path d="m 944 304 5 13 13 5-13 5-5 13-5-13-13-5 13-5Z"/></g>
    </svg>
  </div>;
}
