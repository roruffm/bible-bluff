export type ClubMapLand='water'|'cave'|'hills'|'stable'|'tree'|'village';
/** Story IDs and saved progress stay unchanged. */
export const CLUB_MAP_PLACES:Record<string,{name:string;land:ClubMapLand}>={
  noah:{name:'Noahs Arche',land:'water'},jona:{name:'Jona im Fisch',land:'water'},
  petrus:{name:'Petrus am Ufer',land:'water'},daniel:{name:'Daniels Höhle',land:'cave'},
  teilen:{name:'Alle werden satt',land:'hills'},sturm:{name:'Jesus stillt den Sturm',land:'water'},
  geburt:{name:'Bethlehem',land:'stable'},zachaeus:{name:'Hoch im Baum',land:'tree'},
  schaf:{name:'Schäferwiese',land:'hills'},helfen:{name:'Hilfe am Weg',land:'hills'},
  freunde:{name:'Haus der Freunde',land:'village'},kinder:{name:'Bei Jesus',land:'hills'},
};
export interface ClubMapNode {index:number;x:number;y:number;signX:number;signY:number}
const WORLD_STOPS=[
  {x:15,y:22,signX:15,signY:44},{x:14,y:73,signX:21,signY:91},
  {x:41,y:30,signX:41,signY:53},{x:82,y:22,signX:82,signY:44},
  {x:57,y:62,signX:57,signY:85},{x:83,y:74,signX:83,signY:91},
] as const;
/** Wide maps follow the approved coastline; small viewports get readable sections. */
export function clubMapLayout(start:number,end:number,columns:number):ClubMapNode[]{
  const count=Math.max(0,end-start),rows=Math.max(1,Math.ceil(count/columns));
  return Array.from({length:count},(_,offset)=>{
    if(columns===1&&count<=2)return {index:start+offset,x:offset?65:34,y:offset?66:20,signX:50,signY:offset?88:43};
    if(columns===3&&count===6)return {index:start+offset,...WORLD_STOPS[offset]};
    const row=Math.floor(offset/columns),column=row%2===0?offset%columns:columns-1-offset%columns;
    const x=(column+.5)*100/columns,rowTop=3+row*92/rows;
    return {index:start+offset,x,y:rowTop+39/rows,signX:x,signY:rowTop+82/rows};
  });
}
export function clubMapSprite(index:number){
  return {src:'/kids-club/map/stories-'+(Math.floor(index/6)+1)+'-v1.webp',column:index%3,row:Math.floor(index%6/3)};
}
