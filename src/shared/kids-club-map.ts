/** Storybook places, in the same order as the existing twelve stories. */
export const CLUB_MAP_PLACES:Record<string,{name:string;land:'water'|'hills'|'village'}>={
  noah:{name:'Noahs Hafen',land:'water'},
  jona:{name:'Jonas Küste',land:'water'},
  petrus:{name:'Petrus’ Ufer',land:'water'},
  daniel:{name:'Daniels Höhle',land:'hills'},
  teilen:{name:'Grüne Hügel',land:'hills'},
  sturm:{name:'See Genezareth',land:'water'},
  geburt:{name:'Bethlehem',land:'village'},
  zachaeus:{name:'Jericho',land:'village'},
  schaf:{name:'Schäferwiese',land:'hills'},
  helfen:{name:'Weg nach Jericho',land:'hills'},
  freunde:{name:'Haus der Freunde',land:'village'},
  kinder:{name:'Bei Jesus',land:'hills'},
};

/** A winding trail, with reading order preserved for keyboard and screen readers. */
export function clubMapLayout(start:number,end:number,columns:number){
  const rows=Math.max(1,Math.ceil((end-start)/columns));
  return Array.from({length:Math.max(0,end-start)},(_,offset)=>{
    const row=Math.floor(offset/columns),column=row%2===0?offset%columns:columns-1-offset%columns;
    return {index:start+offset,x:(column+.5)*100/columns,y:6+(row+.5)*90/rows};
  });
}
