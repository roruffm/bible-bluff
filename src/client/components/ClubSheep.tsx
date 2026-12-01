export type SheepMood='welcome'|'curious'|'gentle'|'happy'|'listening';

/** A calm, picture-book companion. Reactions happen once, then settle. */
export function ClubSheep({mood='gentle',puzzlePiece=false}:{mood?:SheepMood;puzzlePiece?:boolean}) {
  return <div class={'club-sheep sheep-'+mood} data-sheep-mood={mood}>
    <span class="club-sheep-shadow"/>
    <img class="club-sheep-picture" src="/kids-club/club-sheep-v1.webp" width="720" height="660" alt="" decoding="async"/>
    {puzzlePiece&&<span class="club-sheep-piece" aria-hidden="true">✦</span>}
  </div>;
}
