import { useId } from 'preact/hooks';
import { CLUB_COUNT_PICTURES, type ClubCountPicture, type ClubPicture as Motif } from '../../shared/kids-club';
import { CLUB_ANSWER_SCENES, CLUB_ANSWER_UNITS, CLUB_COMPOSED_PICTURES, type ClubComposedPicture } from '../lib/club-answer-art';

function Unit({src,x,y,width,height=width}:{src:string;x:number;y:number;width:number;height?:number}) {
  return <image href={src} x={x-width/2} y={y-height/2} width={width} height={height} preserveAspectRatio="xMidYMid meet"/>;
}

function Meadow({table=false}:{table?:boolean}) {
  return <><rect width="220" height="140" fill={table?'#fff0da':'#bde9ff'}/><path d="M0 104Q110 77 220 104V140H0Z" fill={table?'#e7c89f':'#b8e493'}/></>;
}

/** Quantities are assembled from single cutouts, never guessed by an image model. */
function CountingScene({kind,count}:{kind:'baskets'|'sheep'|'friends';count:number}) {
  const columns=kind==='sheep'&&count===100?10:kind==='friends'?Math.min(count,6):Math.min(count,4);
  const rows=Math.ceil(count/columns),cellW=192/columns,cellH=102/rows;
  const size=Math.min(cellW*.9,cellH*.94,100);
  const src=CLUB_ANSWER_UNITS[kind];
  return <><Meadow table={kind==='baskets'}/>
    {Array.from({length:count},(_,i)=>{
      const row=Math.floor(i/columns),inRow=Math.min(columns,count-row*columns);
      const x=110+(i%columns-(inRow-1)/2)*cellW,y=5+(row+.5)*cellH;
      return <g key={i} data-count-item={kind}><Unit src={src} x={x} y={y} width={size}/></g>;
    })}
    <rect x="78" y="113" width="64" height="23" rx="11" fill="#fffaf0" stroke="#12324a" stroke-width="2"/>
    <text x="110" y="130" text-anchor="middle" font-size="18" font-weight="800" fill="#12324a">{count}</text>
  </>;
}

function CalendarPicture({days}:{days:number}) {
  return <><Meadow/>
    <g stroke="#12324a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
      <rect x="30" y="19" width="160" height="112" rx="14" fill="#fffaf0"/>
      <path d="M30 46V33Q30 19 44 19H176Q190 19 190 33V46Z" fill="#cbb5e8"/>
      <path d="M64 13V27M156 13V27" fill="none"/>
    </g>
    <Unit src={CLUB_ANSWER_UNITS.dayNight} x={148} y={80} width={69} height={58}/>
    <text x="77" y="99" text-anchor="middle" font-size="51" font-weight="800" fill="#12324a">{days}</text>
    <text x="110" y="121" text-anchor="middle" font-size="17" font-weight="800" fill="#12324a">{days===1?'Tag':'Tage'}</text>
  </>;
}

function ComposedPicture({motif}:{motif:ClubComposedPicture}) {
  const picture=CLUB_COMPOSED_PICTURES[motif];
  if(picture.kind==='calendar')return <CalendarPicture days={picture.days}/>;
  if(picture.kind==='children')return <CountingScene kind="friends" count={picture.count}/>;
  if(picture.kind==='bread')return <><Meadow/><Unit src={CLUB_ANSWER_UNITS.bread} x={110} y={77} width={166} height={112}/></>;
  return <><Meadow table/>
    {picture.kind==='breadMilk'?<>
      {[46,110,174].map(x=><g key={x} data-count-item="bread"><Unit src={CLUB_ANSWER_UNITS.bread} x={x} y={39} width={64} height={57}/></g>)}
      <g data-count-item="milk"><Unit src={CLUB_ANSWER_UNITS.milk} x={110} y={101} width={66} height={70}/></g>
    </>:<>
      {Array.from({length:7},(_,i)=><g key={i} data-count-item="fig"><Unit src={CLUB_ANSWER_UNITS.fig} x={i<4?43+i*44:65+(i-4)*44} y={i<4?30:76} width={43} height={43}/></g>)}
      <g data-count-item="cheese"><Unit src={CLUB_ANSWER_UNITS.cheese} x={110} y={119} width={70} height={39}/></g>
    </>}
  </>;
}

/** Every Club answer uses the same illustration family as “Ein Schaf fehlt!”. */
export function ClubPicture({motif}:{motif:Motif}) {
  const id=useId(),count=CLUB_COUNT_PICTURES[motif as ClubCountPicture];
  const scene=CLUB_ANSWER_SCENES[motif as keyof typeof CLUB_ANSWER_SCENES];
  return <svg class="kids-story-picture" viewBox="-11 -7 242 154" aria-hidden="true" data-motif={motif}>
    <defs><clipPath id={`${id}-club-frame`}><rect width="220" height="140" rx="18"/></clipPath></defs>
    <g clip-path={`url(#${id}-club-frame)`}>
      {count?<CountingScene {...count}/>:scene?<image href={scene} width="220" height="140" preserveAspectRatio="xMidYMid slice"/>:<ComposedPicture motif={motif as ClubComposedPicture}/>}
    </g>
    <rect width="220" height="140" rx="18" fill="none" stroke="#12324a" stroke-width="3.5"/>
  </svg>;
}
