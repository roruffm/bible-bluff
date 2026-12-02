export const SHEEP_TOUCH_REACTIONS=['look','sneeze','shake','leap'] as const;
export type SheepTouchReaction=typeof SHEEP_TOUCH_REACTIONS[number];
export const SHEEP_TOUCH_LABELS:Record<SheepTouchReaction,string>={
  look:'Salomäh schaut zu deiner Hand.',sneeze:'Salomäh niest.',
  shake:'Salomäh schüttelt ihre Wolle.',leap:'Salomäh macht einen fröhlichen Satz.',
};
/** A shuffled bag gives every reaction a turn and avoids repeats between bags. */
export function sheepTouchBag(previous?:SheepTouchReaction,random= Math.random):SheepTouchReaction[]{
  const bag:SheepTouchReaction[]=[...SHEEP_TOUCH_REACTIONS];
  for(let i=bag.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];}
  if(bag[0]===previous)[bag[0],bag[bag.length-1]]=[bag[bag.length-1],bag[0]];
  return bag;
}
/** Normalized coordinates come from the stationary touch button, never moving artwork. */
export function sheepTouchGaze(x:number,y:number){
  const clamp=(n:number)=>Math.max(-1,Math.min(1,Number.isFinite(n)?n:0));
  const dx=clamp((x-.65)*2),dy=clamp((y-.4)*2);
  return {x:Math.round(dx*26),y:Math.round(dy*22),tilt:Math.round(dx*9+dy*3),hop:dx<0?-30:30};
}
