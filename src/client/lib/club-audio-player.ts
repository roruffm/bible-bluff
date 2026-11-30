import { CLUB_AUDIO_FILES, type ClubAudioFile } from './club-audio-files';

export interface ClubAudioState { speaking:boolean; cue:string|null; answer:number|null }
export type ClubClip = Pick<HTMLAudioElement,'play'|'pause'|'currentTime'|'preload'|'onplaying'|'onended'|'onerror'|'ontimeupdate'>;
const idle=():ClubAudioState=>({speaking:false,cue:null,answer:null});

/** Missing recordings stay silent. A sequence token prevents old events from restarting playback. */
export class ClubAudioPlayer {
  private sequence=0;
  private current:ClubClip|undefined;
  constructor(
    private onState:(state:ClubAudioState)=>void,
    private onError:()=>void,
    private files:Readonly<Record<string,ClubAudioFile>>=CLUB_AUDIO_FILES,
    private create:(src:string)=>ClubClip=src=>new Audio(src),
  ) {}
  available(ids:readonly string[]) {return ids.some(id=>!!this.files[id]?.src);}
  get any() {return Object.values(this.files).some(file=>!!file.src);}
  private detach(clip:ClubClip) {clip.onplaying=null;clip.onended=null;clip.onerror=null;clip.ontimeupdate=null;}
  stop() {
    this.sequence++;
    if(this.current){const clip=this.current;this.current=undefined;this.detach(clip);clip.pause();try{clip.currentTime=0;}catch{}}
    this.onState(idle());
  }
  play(ids:readonly string[],enabled=true) {
    this.stop();
    if(!enabled)return;
    const sequence=this.sequence,queue=ids.filter(id=>!!this.files[id]?.src);
    let index=0;
    const next=()=>{
      if(sequence!==this.sequence)return;
      const id=queue[index++];
      if(!id){this.onState(idle());return;}
      const file=this.files[id];let clip:ClubClip;
      try{clip=this.create(file.src);}catch{this.onState(idle());this.onError();return;}
      this.current=clip;clip.preload='auto';
      const active=()=>sequence===this.sequence&&this.current===clip;
      const fail=()=>{if(!active())return;this.stop();this.onError();};
      clip.onplaying=()=>{if(active())this.onState({speaking:true,cue:id,answer:null});};
      clip.ontimeupdate=()=>{
        if(!active()||!file.answerStarts)return;
        const answer=file.answerStarts.reduce((last,time,i)=>clip.currentTime>=time?i:last,-1);
        this.onState({speaking:true,cue:id,answer:answer<0?null:answer});
      };
      clip.onended=()=>{if(!active())return;this.detach(clip);this.current=undefined;this.onState(idle());next();};
      clip.onerror=fail;
      try{Promise.resolve(clip.play()).catch(fail);}catch{fail();}
    };
    next();
  }
}
