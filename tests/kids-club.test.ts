import { describe, expect, it } from 'vitest';
import { CLUB_STATIONS, CLUB_COUNT_PICTURES, type ClubCountPicture, clubMapStations, clubRiddle, freshClubGame, readClubGame, updateClubGame } from '../src/shared/kids-club';

describe('Kids Club solo expedition',()=>{
  it.each(['discover','detective'] as const)('can finish every station in %s, awarding each card once',level=>{
    let game=freshClubGame(level);
    for(let i=0;i<CLUB_STATIONS.length;i++) {
      game=updateClubGame(game,{type:'start'});
      game=updateClubGame(game,{type:'answer',index:clubRiddle(game).correct});
      expect(game.stars).toHaveLength(i+1);
      expect(updateClubGame(game,{type:'answer',index:clubRiddle(game).correct})).toEqual(game);
      expect(readClubGame(JSON.stringify(game))).toEqual(game);
      game=updateClubGame(game,{type:'next'});
    }
    expect(game.phase).toBe('finished');expect(game.stars).toEqual(CLUB_STATIONS.map(()=>3));
    expect(readClubGame(JSON.stringify(game))).toEqual(game);
  });
  it('allows retries with help and still awards a card; rejects duplicate/invalid taps',()=>{
    let game=updateClubGame(freshClubGame(),{type:'start'});
    game=updateClubGame(game,{type:'answer',index:1});
    expect(game.phase).toBe('question');expect(game.stars).toEqual([]);
    expect(updateClubGame(game,{type:'answer',index:1})).toEqual(game);
    expect(updateClubGame(game,{type:'answer',index:NaN})).toEqual(game);
    game=updateClubGame(game,{type:'hint'});
    game=updateClubGame(game,{type:'answer',index:0});
    expect(game.stars).toEqual([1]);
    game=updateClubGame(game,{type:'next'});
    expect(game.wrong).toEqual([]);expect(game.hinted).toBe(false);
  });
  it('restores a partly solved question without clearing hints or attempts',()=>{
    let game=updateClubGame(freshClubGame(),{type:'start'});
    game=updateClubGame(game,{type:'answer',index:2});game=updateClubGame(game,{type:'hint'});
    expect(readClubGame(JSON.stringify(game))).toEqual(game);
  });
  it('continues an old completed expedition at the first new story and keeps all earned stars',()=>{
    const saved={version:1,level:'discover',step:6,phase:'finished',stars:[3,2,3,1,3,2],wrong:[],hinted:false};
    const game=readClubGame(JSON.stringify(saved))!;
    expect(game).toEqual({...saved,version:2,phase:'map'});
    const next=updateClubGame(game,{type:'start'});
    expect(next.phase).toBe('question');expect(clubRiddle(next)).toBe(CLUB_STATIONS[6].discover);
    expect(next.stars).toEqual(saved.stars);
  });
  it('keeps hints and retry choices when upgrading an unfinished old save',()=>{
    const saved={...freshClubGame(),version:1,phase:'question',wrong:[2],hinted:true};
    expect(readClubGame(JSON.stringify(saved))).toEqual({...saved,version:2});
  });
  it('shows six stations per map and keeps the last page safe after the finale',()=>{
    expect(clubMapStations(0).map(s=>s.index)).toEqual([0,1,2,3,4,5]);
    expect(clubMapStations(6).map(s=>s.index)).toEqual([6,7,8,9,10,11]);
    expect(clubMapStations(CLUB_STATIONS.length)).toEqual(clubMapStations(CLUB_STATIONS.length-1));
  });
  it.each([null,'broken','{}',JSON.stringify({...freshClubGame(),step:100}),JSON.stringify({...freshClubGame(),stars:[999]}),JSON.stringify({...freshClubGame(),phase:'finished'}),JSON.stringify({...freshClubGame(),phase:'question',wrong:[0]}),JSON.stringify({...freshClubGame(),wrong:[1,1]})])('safely ignores malformed or inconsistent saves: %s',raw=>{
    expect(readClubGame(raw)).toBeNull();
  });
  it('provides three distinct choices, a valid solution, a hint and a biblical reference for every level',()=>{
    for(const station of CLUB_STATIONS)for(const level of ['discover','detective'] as const){const r=station[level];expect(new Set(r.answers.map(a=>a.text)).size).toBe(3);expect(r.answers[r.correct]).toBeTruthy();expect(r.hint.length).toBeGreaterThan(20);expect(r.reference).toBeTruthy();}
  });
  it('matches every counting illustration to the amount and subject named by its answer',()=>{
    const kinds:Record<string,string>={Korb:'baskets',Körbe:'baskets',Schafe:'sheep',Freunde:'friends'};
    let checked=0;
    for(const station of CLUB_STATIONS)for(const level of ['discover','detective'] as const)for(const answer of station[level].answers){
      const match=answer.text.match(/^(\d+) (Korb|Körbe|Schafe|Freunde)$/);
      if(!match)continue;
      expect(CLUB_COUNT_PICTURES[answer.picture as ClubCountPicture]).toEqual({count:Number(match[1]),kind:kinds[match[2]]});
      checked++;
    }
    expect(checked).toBe(9);
  });
});
