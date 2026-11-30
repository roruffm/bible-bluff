import { describe, expect, it } from 'vitest';
import { clubPage, clubTabletLayout, fitClubPuzzle } from '../src/client/lib/use-club-tablet';

describe('Kids Club tablet layout',()=>{
  it.each([[1024,768,6,3],[1280,800,6,3],[960,540,3,3],[1024,600,3,3],[768,1024,6,2],[600,800,4,2],[834,1194,6,2]])('fits %i × %i with %i pictures and %i columns',(width,height,pageSize,columns)=>{
    expect(clubTabletLayout(width,height)).toEqual({active:true,pageSize,columns});
  });
  it.each([[390,844],[844,390],[1920,1080],[600,720]])('keeps the regular responsive layout on %i × %i',(width,height)=>{
    expect(clubTabletLayout(width,height).active).toBe(false);
    expect(clubTabletLayout(width,height).pageSize).toBe(12);
  });
  it.each([3,4,6,12])('keeps every story index exactly once with page size %i',size=>{
    const indices:number[]=[];
    for(let page=0;page<Math.ceil(12/size);page++){
      const range=clubPage(12,page,size);
      indices.push(...Array.from({length:range.end-range.start},(_,offset)=>range.start+offset));
    }
    expect(indices).toEqual(Array.from({length:12},(_,i)=>i));
  });
  it('clamps the current page when rotation changes the number of pictures',()=>{
    expect(clubPage(12,3,6)).toEqual({page:1,pages:2,start:6,end:12});
    expect(clubPage(12,-1,4)).toEqual({page:0,pages:3,start:0,end:4});
    expect(clubPage(11,4,4)).toEqual({page:2,pages:3,start:8,end:11});
  });
  it.each([[2,2],[3,2],[4,3]])('fits the entire %i × %i board, including its frame and gaps',(columns,rows)=>{
    for(const [width,height] of [[620,260],[540,450],[560,210],[400,300]]){
      const board=fitClubPuzzle(width,height,columns,rows);
      const outerHeight=(board-10-2*(columns-1))*154/242+10+2*(rows-1);
      expect(board).toBeLessThanOrEqual(width);
      expect(outerHeight).toBeLessThanOrEqual(height);
      expect(board).toBeGreaterThan(100);
      if(board<width){
        expect((board+1-10-2*(columns-1))*154/242+10+2*(rows-1)).toBeGreaterThan(height);
      }
    }
  });
});
