import { describe,expect,it } from 'vitest';
import { existsSync } from 'node:fs';
import { CLUB_STATIONS } from '../src/shared/kids-club';
import { CLUB_MAP_PLACES,clubMapLayout,clubMapSprite } from '../src/shared/kids-club-map';
import { clubMapViewport } from '../src/client/lib/use-club-map-layout';
import { clubPage } from '../src/client/lib/use-club-tablet';

describe('Kids Club adventure map',()=>{
  it('gives every existing story a matching place and a unique illustrated sprite',()=>{
    expect(Object.keys(CLUB_MAP_PLACES).sort()).toEqual(CLUB_STATIONS.map(s=>s.id).sort());
    const cells=CLUB_STATIONS.map((story,i)=>{
      const sprite=clubMapSprite(i);
      expect(existsSync('src/client/public'+sprite.src)).toBe(true);
      return sprite.src+':'+sprite.column+':'+sprite.row;
    });
    expect(new Set(cells).size).toBe(12);
    expect(CLUB_MAP_PLACES.daniel.land).toBe('cave');
    for(const id of ['noah','jona','petrus','sturm'])expect(CLUB_MAP_PLACES[id].land).toBe('water');
  });
  it.each([[2,1],[3,3],[4,2],[6,2],[6,3]])('keeps all twelve choices reachable with %i stories and %i columns',(size,columns)=>{
    const seen:number[]=[];
    for(let start=0;start<12;start+=size){
      const nodes=clubMapLayout(start,Math.min(start+size,12),columns);
      for(const node of nodes){
        seen.push(node.index);
        expect(node.signX).toBeGreaterThan(10);expect(node.signX).toBeLessThan(90);
        expect(node.signY).toBeGreaterThan(node.y);expect(node.signY).toBeLessThan(94);
      }
      expect(new Set(nodes.map(n=>n.signX+':'+n.signY)).size).toBe(nodes.length);
    }
    expect(seen).toEqual(Array.from({length:12},(_,i)=>i));
  });
  it.each([
    [320,740,false,'phone',2,1],[390,844,true,'phone',2,1],[430,932,true,'phone',2,1],
    [844,390,true,'phone',3,3],[932,430,true,'phone',3,3],
    [600,800,true,'tablet',4,2],[768,1024,true,'tablet',6,2],
    [1024,768,false,'tablet',6,3],[960,540,true,'tablet',3,3],[1280,800,true,'tablet',6,3],
    [1280,800,false,'desktop',6,3],[1363,936,false,'desktop',6,3],[1920,1080,false,'desktop',6,3],
  ] as const)('chooses a usable map on %i × %i with touch=%s',(w,h,touch,device,pageSize,columns)=>{
    expect(clubMapViewport(w,h,touch)).toEqual({device,orientation:w>h?'landscape':'portrait',pageSize,columns});
  });
  it('keeps the selected story in view when changing device size or orientation',()=>{
    for(let story=0;story<CLUB_STATIONS.length;story++){
      for(const size of [2,3,4,6]){
        const range=clubPage(CLUB_STATIONS.length,Math.floor(story/size),size);
        expect(story).toBeGreaterThanOrEqual(range.start);expect(story).toBeLessThan(range.end);
      }
    }
  });
});
