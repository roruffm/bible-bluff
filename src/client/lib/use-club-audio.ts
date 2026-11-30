import { useEffect, useRef, useState } from 'preact/hooks';
import { ClubAudioPlayer, type ClubAudioState } from './club-audio-player';

export function useClubAudio(enabled:boolean) {
  const [state,setState]=useState<ClubAudioState>({speaking:false,cue:null,answer:null});
  const [error,setError]=useState('');
  const player=useRef<ClubAudioPlayer|null>(null);
  if(!player.current)player.current=new ClubAudioPlayer(setState,()=>setError('Der Ton konnte gerade nicht starten. Versuche es noch einmal.'));
  useEffect(()=>()=>player.current?.stop(),[]);
  return {...state,error,setError,
    any:player.current.any,
    available:(ids:readonly string[])=>player.current!.available(ids),
    play:(ids:readonly string[],force=false)=>{setError('');player.current!.play(ids,enabled||force);},
    stop:()=>player.current!.stop(),
  };
}
