import { describe, expect, it } from 'vitest';
import { CLUB_STATIONS, clubRiddle, freshClubGame, readClubGame, updateClubGame } from '../src/shared/kids-club';

describe('Kids Club solo expedition',()=>{
  it.each(['discover','detective'] as const)('can finish all six stations in %s, awarding each card once',level=>{
    let game=freshClubGame(level);
    for(let i=0;i<6;i++) {
      game=updateClubGame(game,{type:'start'});
      game=updateClubGame(game,{type:'answer',index:clubRiddle(game).correct});
      expect(game.stars).toHaveLength(i+1);
      expect(updateClubGame(game,{type:'answer',index:clubRiddle(game).correct})).toEqual(game);
      expect(readClubGame(JSON.stringify(game))).toEqual(game);
      game=updateClubGame(game,{type:'next'});
    }
    expect(game.phase).toBe('finished');expect(game.stars).toEqual([3,3,3,3,3,3]);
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
  it.each([null,'broken','{}',JSON.stringify({...freshClubGame(),step:100}),JSON.stringify({...freshClubGame(),stars:[999]}),JSON.stringify({...freshClubGame(),phase:'finished'}),JSON.stringify({...freshClubGame(),phase:'question',wrong:[0]}),JSON.stringify({...freshClubGame(),wrong:[1,1]})])('safely ignores malformed or inconsistent saves: %s',raw=>{
    expect(readClubGame(raw)).toBeNull();
  });
  it('provides three distinct choices, a valid solution, a hint and a biblical reference for every level',()=>{
    for(const station of CLUB_STATIONS)for(const level of ['discover','detective'] as const){const r=station[level];expect(new Set(r.answers.map(a=>a.text)).size).toBe(3);expect(r.answers[r.correct]).toBeTruthy();expect(r.hint.length).toBeGreaterThan(20);expect(r.reference).toBeTruthy();}
  });
});
