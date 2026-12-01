export type WoolItem='puzzle'|'leaf'|'brush';
export const WOOL_NAMES:Record<WoolItem,string>={puzzle:'Puzzleteil',leaf:'Blatt',brush:'Pinsel'};
export const nextWoolItem=(item:WoolItem):WoolItem=>item==='puzzle'?'leaf':item==='leaf'?'brush':'puzzle';

/** Small illustrated props use the same navy outline and soft activity colors. */
export function ClubWoolProp({item,tuft=false}:{item:WoolItem;tuft?:boolean}){
  return <svg data-sheep-art class="club-wool-picture" viewBox="-12 -12 124 124" aria-hidden="true" focusable="false">
    {item==='puzzle'?<><path d="M23 18H43C33-3 67-3 57 18H78Q86 18 86 26V43C109 33 109 67 86 57V78Q86 86 78 86H58C68 109 34 109 44 86H23Q15 86 15 78V59C-8 69-8 35 15 45V26Q15 18 23 18Z" fill="#cbb5e8" stroke="#123947" stroke-width="6" stroke-linejoin="round"/><path d="M27 29H37M27 40V60" stroke="#f1e7fc" stroke-width="6" stroke-linecap="round"/></>:item==='leaf'?<><path d="M18 79C-2 17 58 2 91 8C92 52 75 94 18 79Z" fill="#92c787" stroke="#123947" stroke-width="6"/><path d="M8 99Q39 54 74 25M32 65L27 43M48 47L69 50" fill="none" stroke="#346448" stroke-width="5" stroke-linecap="round"/></>:<g transform="rotate(28 50 50)"><path d="M42 54L39 94Q49 106 60 94L57 54Z" fill="#d5a77d" stroke="#123947" stroke-width="5"/><path d="M37 39H63V62H37Z" fill="#bdc6d5" stroke="#123947" stroke-width="5"/><path d="M37 39C23 13 59 12 55-4C75 7 76 31 63 39Z" fill="#b494d6" stroke="#123947" stroke-width="5"/><path d="M42 27Q44 19 52 16" fill="none" stroke="#e9d8fa" stroke-width="5" stroke-linecap="round"/></g>}
    {tuft&&<path d="M5 89Q-1 67 18 72Q24 54 38 68Q55 56 60 74Q81 66 83 88" fill="#fff1db" stroke="#123947" stroke-width="4" stroke-linecap="round"/>}
  </svg>;
}
