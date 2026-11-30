import type { JSX } from 'preact';
import { useId } from 'preact/hooks';
import { CLUB_COUNT_PICTURES, type ClubCountPicture, type ClubScenePicture, type ClubPicture as Motif } from '../../shared/kids-club';
import type { StoryMotif } from '../../shared/kids-show-questions';
import { Cloud, Face, Kid, Spark } from './KidsCuteParts';
import { StoryPicture } from './KidsStoryArt';

function Sheep({x=110,y=79,s=1}:{x?:number;y?:number;s?:number}) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-28 17v21m40-21v21" stroke="#776d7f" stroke-width="9"/>
    {[-30,-10,10,28].map((cx,i)=><circle key={cx} cx={cx} cy={i%2?2:-9} r="22" fill="#fffdf3"/>)}
    <ellipse cx="12" cy="1" rx="18" ry="23" fill="#ddd3dd"/>
    <ellipse cx="-7" cy="-7" rx="10" ry="5" fill="#ddd3dd" transform="rotate(25 -7 -7)"/><ellipse cx="31" cy="-7" rx="10" ry="5" fill="#ddd3dd" transform="rotate(-25 31 -7)"/>
    <Face x={12} y={0} s={.65}/><circle cx="8" cy="-24" r="9" fill="#fffdf3"/><circle cx="20" cy="-24" r="9" fill="#fffdf3"/>
  </g>;
}
function Basket() {
  return <><path d="M-21-6q0-34 21-34T21-6" fill="none" stroke="#b98153" stroke-width="5"/>
    {[-13,0,13].map((x,i)=><ellipse key={x} cx={x} cy={i===1?-12:-8} rx="11" ry="9" fill="#efb36a"/>)}
    <path d="M-26-6h52l-6 32h-40z" fill="#e2b37a"/><path d="M-23 4h46m-43 11h40" stroke="#c28e5c" stroke-width="2"/>
    <Face x={0} y={9} s={.55}/></>;
}

function CountingScene({kind,count}:{kind:'baskets'|'sheep'|'friends';count:number}) {
  const columns=kind==='sheep'&&count===100?10:kind==='friends'?Math.min(count,6):Math.min(count,4);
  const rows=Math.ceil(count/columns), cellW=190/columns, cellH=92/rows;
  const unit=kind==='sheep'?[108,78]:kind==='friends'?[56,86]:[60,72];
  const scale=Math.min(cellW/unit[0],cellH/unit[1],kind==='baskets'?1.5:1.1);
  return <><rect width="220" height="140" fill={kind==='baskets'?'#fff0da':'#e4f2dc'} stroke="none"/>
    <path d="M0 110h220v30H0z" fill={kind==='baskets'?'#e5c59a':'#bedda9'} stroke="none"/>
    {Array.from({length:count},(_,i)=>{
      const row=Math.floor(i/columns), inRow=Math.min(columns,count-row*columns);
      const x=110+(i%columns-(inRow-1)/2)*cellW, y=12+(row+.5)*cellH;
      return <g key={i} data-count-item={kind} transform={`translate(${x} ${y}) scale(${scale})`}>
        {kind==='sheep'?<Sheep x={0} y={-3}/>:kind==='baskets'?<Basket/>:<Kid x={0} y={-17} s={1} robe={['#9c87cf','#83bbdb','#e9a470','#94c89c'][i%4]} skin={i%2?'#dba97e':'#ffdcc4'} curly={i%3===1}/>}</g>;
    })}
    <g><rect x="78" y="113" width="64" height="23" rx="11" fill="#fffaf0" stroke-width="2"/><text x="110" y="130" text-anchor="middle" font-size="18" font-weight="800" fill="#12324a" stroke="none">{count}</text></g>
  </>;
}

function RasterPicture({src,background}:{src:string;background:string}) {
  return <><rect width="220" height="140" fill={background} stroke="none"/>
    <image href={src} x="0" y="0" width="220" height="140" preserveAspectRatio="xMidYMid meet"/>
    <Spark x={24} y={28} r={5}/><Spark x={196} y={107} r={5}/></>;
}

const ART: Record<ClubScenePicture,()=>JSX.Element> = {
  horse:()=> <><rect width="220" height="140" fill="#d5f1ff" stroke="none"/><Cloud x={30} y={28}/><path d="M0 112q110-22 220 0v28H0z" fill="#addd93"/>
    <path d="M76 104v24m18-24v24m29-24v24m15-24v24" stroke="#b67d51" stroke-width="10"/>
    <path d="M68 84q-23-8-24 16" fill="none" stroke="#79513d" stroke-width="9"/>
    <ellipse cx="105" cy="91" rx="43" ry="24" fill="#d9a071"/>
    <path d="M125 87q12-15 11-42l23 4q3 28-12 49z" fill="#d9a071"/>
    <path d="M135 43q-7-15-2-20 11 3 12 18m15-1q2-16 10-17 5 9-2 23" fill="#d9a071"/>
    <path d="M135 44q-12 7-12 35l10 7q-3-21 7-33" fill="#79513d"/>
    <ellipse cx="156" cy="52" rx="23" ry="22" fill="#d9a071"/><ellipse cx="161" cy="66" rx="18" ry="11" fill="#f1d2ad"/>
    <Face x={156} y={49} s={.65}/><path d="M151 33q5-8 11 0l-3 14h-5z" fill="#fff4da" stroke="none"/><Spark x={190} y={28}/>
  </>,
  healed:()=> <><rect width="220" height="140" fill="#dceff4" stroke="none"/><path d="M0 119h220v21H0z" fill="#d8bf91"/>
    <path d="m94 104-16 23m29-23 19 22" stroke="#b78d6d" stroke-width="8"/><ellipse cx="75" cy="128" rx="11" ry="5" fill="#79513d"/><ellipse cx="129" cy="127" rx="11" ry="5" fill="#79513d"/>
    <Kid x={98} y={39} s={.9} robe="#9c87cf" beard="#8a5a3c"/>
    <g transform="rotate(-18 155 80)"><rect x="139" y="43" width="33" height="73" rx="9" fill="#fff1d5"/><path d="M145 49v61m9-61v61m9-61v61" stroke="#cba97e" stroke-width="2"/><path d="M140 66h31m-31 29h31" stroke="#9c87cf" stroke-width="4"/></g>
    <path d="m112 75 26 7" stroke="#ffdcc4" stroke-width="8"/><circle cx="141" cy="83" r="5" fill="#ffdcc4"/><Spark x={52} y={31}/><Spark x={190} y={27} r={5}/>
  </>,
  prayer:()=> <RasterPicture src="/kids-club/prayer-v1.webp" background="#e6eef8"/>,
  angel:()=> <RasterPicture src="/kids-club/angel-v1.webp" background="#fff1d5"/>,
  sheep:()=> <><rect width="220" height="140" fill="#d5f1ff" stroke="none"/><Cloud x={20} y={30}/><path d="M0 110q100-30 220 0v30H0z" fill="#addd93"/><Sheep/><Spark x={181} y={37}/></>,
  house:()=> <><rect width="220" height="140" fill="#d5f1ff" stroke="none"/><Cloud x={155} y={25}/><path d="M0 118h220v22H0z" fill="#abd59a"/><rect x="46" y="42" width="128" height="88" rx="7" fill="#f5cf91"/><rect x="38" y="34" width="144" height="14" rx="5" fill="#c68a69"/><path d="M88 130V92q0-22 22-22t22 22v38" fill="#98735d"/><path d="M57 57h20v24H57zm86 0h20v24h-20z" fill="#b1e0f4"/><path d="M67 57v24m86-24v24"/><circle cx="119" cy="104" r="2" fill="#ffda69"/></>,
  help:()=> <><rect width="220" height="140" fill="#e9f4df" stroke="none"/><path d="M0 117q110-24 220 0v23H0z" fill="#d8bf91"/><Kid x={60} y={61} s={.9} robe="#9c87cf"/><path d="m74 97 39 3m-43 1 28 12" stroke="#f7d3b7" stroke-width="11"/><path d="M106 118V83h77v35" fill="#acd8ec"/><circle cx="150" cy="71" r="20" fill="#f7d3b7"/><Face x={150} y={72} s={.65}/><path d="m135 59 29 5" stroke="#fffdf4" stroke-width="10"/><path d="M110 26c-13-17-32 2 0 23 32-21 13-40 0-23z" fill="#f59aa8"/></>,
  friends:()=> <><rect width="220" height="140" fill="#dceff4" stroke="none"/><path d="M0 116h220v24H0z" fill="#d2e6bd"/>{[42,87,132,177].map((x,i)=><Kid key={x} x={x} y={64} s={.8} robe={['#9c87cf','#83bbdb','#e9a470','#94c89c'][i]} skin={i%2?'#dba97e':'#ffdcc4'} curly={i===1}/>)}<Spark x={109} y={20}/></>,
  bed:()=> <><rect width="220" height="140" fill="#e6e0f5" stroke="none"/><path d="M36 47q74-15 148 0l-7 58q-67-14-134 0z" fill="#fffaf0"/><path d="m36 47-8-8m156 8 8-8m-15 66 8 8m-142-8-8 8"/><path d="M55 57q56-10 111 0m-106 37q50-9 101 0" fill="none" stroke="#e0c7ba" stroke-width="2"/><Spark x={176} y={24}/><Spark x={37} y={115} r={5}/></>,
  children:()=> <><rect width="220" height="140" fill="#e8f3dc" stroke="none"/><path d="M0 118h220v22H0z" fill="#afd59b"/><Kid x={57} y={72} s={.8} robe="#d89bc0" hood="#9679b8"/><Kid x={112} y={62} s={.9} robe="#83b8e2" skin="#dba97e" curly/><Kid x={167} y={75} s={.75} robe="#edc268"/><path d="M111 18c-12-16-29 2 0 20 29-18 12-36 0-20z" fill="#f299aa"/></>,
  shepherd:()=> <><rect width="220" height="140" fill="#414f83" stroke="none"/><Spark x={167} y={22}/><Spark x={122} y={39} r={5}/><path d="M0 118q110-24 220 0v22H0z" fill="#98b98a"/><Kid x={65} y={55} s={.95} hood="#e3c994" robe="#9e8bc7" beard="#825f48"/><path d="M95 128V47q0-20 14-20t14 20" fill="none" stroke="#b18460" stroke-width="6"/><Sheep x={163} y={98} s={.65}/></>,
  coins:()=> <><rect width="220" height="140" fill="#e5f1e8" stroke="none"/><path d="M0 114h220v26H0z" fill="#bfdcbd"/>{[[72,99],[110,99],[148,99],[91,73],[129,73],[110,47]].map(([x,y])=><g key={`${x}-${y}`}><circle cx={x} cy={y} r="19" fill="#ffda69"/><circle cx={x} cy={y} r="12" fill="none" stroke="#cb973a" stroke-width="2"/><path d={`M${x-6} ${y-8}v10`} stroke="#fff4c9" stroke-width="3"/></g>)}<Spark x={172} y={34}/></>,
};

/** New Club illustrations share the picture frame and characters used by the Kids show. */
export function ClubPicture({motif}:{motif:Motif}) {
  const id=useId(), Art=ART[motif as ClubScenePicture], count=CLUB_COUNT_PICTURES[motif as ClubCountPicture];
  if(!Art&&!count)return <StoryPicture motif={motif as StoryMotif}/>;
  return <svg class="kids-story-picture" viewBox="-11 -7 242 154" aria-hidden="true" data-motif={motif}>
    <defs><clipPath id={`${id}-club-frame`}><rect width="220" height="140" rx="18"/></clipPath></defs>
    <g stroke="#12324a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><g clip-path={`url(#${id}-club-frame)`}>{count?<CountingScene {...count}/>:<Art/>}</g><rect width="220" height="140" rx="18" fill="none"/></g>
  </svg>;
}
