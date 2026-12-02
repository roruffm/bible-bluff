import { describe, expect, it, vi } from 'vitest';
import { existsSync } from 'node:fs';
import { CLUB_STATIONS } from '../src/shared/kids-club';
import { CLUB_AUDIO_CUES, CLUB_LINES, clubLineAudio, clubQuizAudio } from '../src/shared/kids-club-audio';
import { ClubAudioPlayer, type ClubAudioState, type ClubClip } from '../src/client/lib/club-audio-player';
import { CLUB_AUDIO_FILES } from '../src/client/lib/club-audio-files';

function clip():ClubClip {
  return {play:vi.fn().mockResolvedValue(undefined),pause:vi.fn(),currentTime:0,preload:'none',onplaying:null,onended:null,onerror:null,ontimeupdate:null};
}
function fire(audio:ClubClip,name:'onplaying'|'onended'|'onerror'|'ontimeupdate') {
  const handler=audio[name] as ((event:Event)=>void)|null;
  handler?.call(audio,new Event(name.slice(2)));
}
describe('prepared Kids Club recordings',()=>{
  it('registers only the supplied sheep recordings and leaves missing recordings silent',()=>{
    expect(Object.keys(CLUB_AUDIO_FILES).sort()).toEqual(['club-welcome','club-greet-wool','club-greet-curious','club-greet-hello','club-question','club-choose-story','club-puzzle-choose','club-paint-choose','club-paint-intro','club-puzzle-intro'].sort());
    for(const file of Object.values(CLUB_AUDIO_FILES)){
      expect(file.src).toMatch(/^\/kids-club\/audio\/salomaeh\/club-[a-z-]+-v[1-9]\d*\.mp3$/);
      expect(existsSync(new URL('../src/client/public'+file.src,import.meta.url))).toBe(true);
    }
    expect(CLUB_LINES.welcome).toContain('dein Bibelschaf');
    const create=vi.fn(()=>clip());
    const player=new ClubAudioPlayer(vi.fn(),vi.fn(),undefined,create);
    player.play(['club-wait','club-correct','club-choose-next','club-puzzle-done']);
    expect(player.any).toBe(true);
    expect(create).not.toHaveBeenCalled();
    player.play(['club-welcome']);
    expect(create).toHaveBeenCalledWith('/kids-club/audio/salomaeh/club-welcome-v1.mp3');
  });
  it('plays the supplied story selection and replacement coloring-book recording',()=>{
    const create=vi.fn(()=>clip());
    const player=new ClubAudioPlayer(vi.fn(),vi.fn(),undefined,create);
    player.play(['club-choose-story']);
    expect(create).toHaveBeenLastCalledWith('/kids-club/audio/salomaeh/club-choose-story-v1.mp3');
    const story=create.mock.results[0].value;
    player.play(['club-paint-choose']);
    expect(story.pause).toHaveBeenCalled();
    expect(create).toHaveBeenLastCalledWith('/kids-club/audio/salomaeh/club-paint-choose-v2.mp3');
  });
  it('provides a unique filename and exact script for every companion line and question in both levels',()=>{
    expect(new Set(CLUB_AUDIO_CUES.map(c=>c.id)).size).toBe(CLUB_AUDIO_CUES.length);
    expect(new Set(CLUB_AUDIO_CUES.map(c=>c.file)).size).toBe(CLUB_AUDIO_CUES.length);
    for(const cue of CLUB_AUDIO_CUES){expect(cue.file).toBe(cue.id+'.mp3');expect(cue.id).toMatch(/^[a-z0-9-]+$/);expect(cue.text.length).toBeGreaterThan(10);}
    for(const line of Object.keys(CLUB_LINES) as (keyof typeof CLUB_LINES)[])expect(CLUB_AUDIO_CUES.find(c=>c.id===clubLineAudio(line))?.text).toBe(CLUB_LINES[line]);
    for(const station of CLUB_STATIONS)for(const level of ['discover','detective'] as const){
      const question=CLUB_AUDIO_CUES.find(c=>c.id===clubQuizAudio(station.id,level,'question'))!;
      expect(question.text).toContain(station[level].question);
      station[level].answers.forEach((answer,i)=>expect(question.text).toContain('Bild '+(i+1)+': '+answer.text));
      for(const part of ['hint','explanation','insight'] as const)expect(CLUB_AUDIO_CUES.find(c=>c.id===clubQuizAudio(station.id,level,part))?.text).toBe(station[level][part]);
    }
  });
  it('stays silent without recordings and does not create a media element or request missing files',()=>{
    const create=vi.fn(()=>clip()),state=vi.fn(),error=vi.fn();
    const player=new ClubAudioPlayer(state,error,{},create);
    player.play(['club-welcome','missing']);
    expect(player.any).toBe(false);expect(player.available(['club-welcome'])).toBe(false);
    expect(create).not.toHaveBeenCalled();expect(error).not.toHaveBeenCalled();
    expect(state).toHaveBeenLastCalledWith({speaking:false,cue:null,answer:null});
  });
  it('plays only supplied clips in sequence and ends speaking when the recording ends',()=>{
    const clips:ClubClip[]=[],states:ClubAudioState[]=[];
    const player=new ClubAudioPlayer(s=>states.push(s),vi.fn(),{first:{src:'/first.mp3'},last:{src:'/last.mp3'}},()=>{const a=clip();clips.push(a);return a;});
    player.play(['missing','first','last']);
    expect(clips).toHaveLength(1);expect(states.at(-1)?.speaking).toBe(false);
    fire(clips[0],'onplaying');expect(states.at(-1)).toEqual({speaking:true,cue:'first',answer:null});
    fire(clips[0],'onended');expect(clips).toHaveLength(2);
    fire(clips[1],'onplaying');expect(states.at(-1)?.cue).toBe('last');
    fire(clips[1],'onended');expect(states.at(-1)).toEqual({speaking:false,cue:null,answer:null});
  });
  it('cancels an old sequence completely when the child changes story or stops playback',()=>{
    const clips:ClubClip[]=[],state=vi.fn();
    const player=new ClubAudioPlayer(state,vi.fn(),{one:{src:'/one.mp3'},two:{src:'/two.mp3'}},()=>{const a=clip();clips.push(a);return a;});
    player.play(['one','two']);
    const lateEnd=clips[0].onended as (()=>void)|null,lateStart=clips[0].onplaying as (()=>void)|null;
    player.stop();lateStart?.();lateEnd?.();
    expect(clips).toHaveLength(1);expect(clips[0].pause).toHaveBeenCalled();
    expect(state).toHaveBeenLastCalledWith({speaking:false,cue:null,answer:null});
    player.play(['two']);fire(clips[1],'onplaying');
    lateEnd?.();expect(state).toHaveBeenLastCalledWith({speaking:true,cue:'two',answer:null});
  });
  it('honors mute and uses optional answer timings only while that question is active',()=>{
    const states:ClubAudioState[]=[],a=clip(),create=vi.fn(()=>a);
    const player=new ClubAudioPlayer(s=>states.push(s),vi.fn(),{question:{src:'/question.mp3',answerStarts:[1,3,5]}},create);
    player.play(['question'],false);expect(create).not.toHaveBeenCalled();
    player.play(['question']);fire(a,'onplaying');
    a.currentTime=.5;fire(a,'ontimeupdate');expect(states.at(-1)?.answer).toBeNull();
    a.currentTime=4;fire(a,'ontimeupdate');expect(states.at(-1)?.answer).toBe(1);
    player.stop();expect(states.at(-1)?.answer).toBeNull();
  });
  it('reports a rejected recording once and leaves the animation in its idle state',async()=>{
    const a=clip(),state=vi.fn(),error=vi.fn();
    a.play=vi.fn().mockRejectedValue(new Error('Playback blocked'));
    const player=new ClubAudioPlayer(state,error,{one:{src:'/one.mp3'}},()=>a);
    player.play(['one']);await Promise.resolve();await Promise.resolve();
    expect(error).toHaveBeenCalledTimes(1);expect(state).toHaveBeenLastCalledWith({speaking:false,cue:null,answer:null});
  });
});
