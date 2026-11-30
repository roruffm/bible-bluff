import { describe, expect, it } from 'vitest';
import { CLUB_STATIONS, freshClubGame, readClubGame, updateClubGame } from '../src/shared/kids-club';
import { clubStoryBoard, clubStoryStars, freshClubStories, readClubStories, updateClubStories } from '../src/shared/kids-club-stories';

describe('freely chosen Kids Club stories',()=>{
  it.each(['discover','detective'] as const)('plays every story out of order in %s without awarding skipped cards',level=>{
    let game=updateClubStories(freshClubStories(),{type:'level',level});
    for(const story of [8,1,11,3,6,0,10,4,9,2,7,5]){
      const before=clubStoryStars(game);
      game=updateClubStories(game,{type:'start',story});
      expect(clubStoryStars(game)).toEqual(before);
      expect(game.view).toBe('play');expect(game.story).toBe(story);
      game=updateClubStories(game,{type:'answer',index:CLUB_STATIONS[story][level].correct});
      expect(clubStoryBoard(game)?.earned).toBe(3);
      expect(clubStoryStars(game)).toEqual(before.map((stars,i)=>i===story?3:stars));
      expect(readClubStories(JSON.stringify(game))).toEqual(game);
      expect(updateClubStories(game,{type:'answer',index:0})).toBe(game);
      expect(updateClubStories(game,{type:'hint'})).toBe(game);
      game=updateClubStories(game,{type:'gallery'});
    }
    expect(clubStoryStars(game)).toEqual(CLUB_STATIONS.map(()=>3));
  });
  it('resumes hints and wrong choices separately for each story and difficulty',()=>{
    let game=updateClubStories(freshClubStories(),{type:'start',story:1});
    const correct=CLUB_STATIONS[1].discover.correct;
    game=updateClubStories(game,{type:'answer',index:(correct+1)%3});
    game=updateClubStories(game,{type:'hint'});const saved=clubStoryBoard(game);
    game=updateClubStories(game,{type:'start',story:9});
    game=updateClubStories(game,{type:'answer',index:CLUB_STATIONS[9].discover.correct});
    game=updateClubStories(game,{type:'level',level:'detective'});
    game=updateClubStories(game,{type:'start',story:1});
    expect(clubStoryBoard(game)).toEqual({wrong:[],hinted:false,earned:0,best:0});
    game=updateClubStories(game,{type:'level',level:'discover'});
    game=updateClubStories(game,{type:'start',story:1});
    expect(clubStoryBoard(game)).toEqual(saved);
    game=updateClubStories(game,{type:'answer',index:correct});
    expect(clubStoryBoard(game)?.earned).toBe(1);
    expect(clubStoryStars(game).filter(Boolean)).toEqual([1,3]);
  });
  it('replays a completed story and keeps the best earned stars when a later attempt needs help',()=>{
    let game=updateClubStories(freshClubStories(),{type:'start',story:4});
    const correct=CLUB_STATIONS[4].discover.correct;
    game=updateClubStories(game,{type:'answer',index:correct});
    game=updateClubStories(game,{type:'start',story:4});
    expect(clubStoryBoard(game)).toEqual({wrong:[],hinted:false,earned:0,best:3});
    game=updateClubStories(game,{type:'hint'});
    game=updateClubStories(game,{type:'answer',index:correct});
    expect(clubStoryBoard(game)?.earned).toBe(2);expect(clubStoryStars(game)[4]).toBe(3);
    expect(readClubStories(JSON.stringify(game))).toEqual(game);
  });
  it('switches between the gallery and the journey without changing either game’s progress',()=>{
    const journey=updateClubGame(freshClubGame(),{type:'start'}),saved=JSON.stringify(journey);
    let stories=updateClubStories(freshClubStories(),{type:'start',story:11});
    stories=updateClubStories(stories,{type:'hint'});
    const board=clubStoryBoard(stories);
    stories=updateClubStories(stories,{type:'journey'});
    expect(stories.view).toBe('journey');expect(clubStoryBoard(stories)).toEqual(board);
    expect(updateClubStories(stories,{type:'answer',index:0})).toBe(stories);
    stories=updateClubStories(stories,{type:'gallery'});
    stories=updateClubStories(stories,{type:'start',story:11});
    expect(clubStoryBoard(stories)).toEqual(board);expect(readClubGame(saved)).toEqual(journey);
  });
  it('rejects invalid story selections and duplicate or invalid answers',()=>{
    const fresh=freshClubStories();
    for(const story of [-1,12,NaN,1.5])expect(updateClubStories(fresh,{type:'start',story})).toBe(fresh);
    let game=updateClubStories(fresh,{type:'start',story:0});
    for(const index of [-1,3,NaN,1.5])expect(updateClubStories(game,{type:'answer',index})).toBe(game);
    const wrong=(CLUB_STATIONS[0].discover.correct+1)%3;
    game=updateClubStories(game,{type:'answer',index:wrong});
    expect(updateClubStories(game,{type:'answer',index:wrong})).toBe(game);
  });
  it('restores an empty save and rejects malformed, inconsistent, or oversized saves',()=>{
    expect(readClubStories(JSON.stringify(freshClubStories()))).toEqual(freshClubStories());
    const valid=updateClubStories(freshClubStories(),{type:'start',story:0});
    const b=clubStoryBoard(valid)!;
    const invalid=[null,'broken','{}',JSON.stringify({...valid,version:2}),JSON.stringify({...valid,view:'other'}),JSON.stringify({...valid,level:'toString'}),JSON.stringify({...valid,story:12}),JSON.stringify({...valid,boards:[]}),JSON.stringify({...valid,boards:{}}),...[
      {wrong:[1,1]}, {wrong:[CLUB_STATIONS[0].discover.correct]}, {hinted:'yes'}, {earned:4}, {earned:3,best:0}, {earned:3,best:3,hinted:true},
    ].map(patch=>JSON.stringify({...valid,boards:{'discover:0':{...b,...patch}}})),JSON.stringify({...valid,boards:{'discover:99':b}}),JSON.stringify({...valid,boards:{'discover:00':b}})];
    for(const raw of invalid)expect(readClubStories(raw)).toBeNull();
  });
});
