import type { RefObject } from 'preact';
import { ClubCompanion } from '../components/ClubCompanion';
import { ClubPuzzlePicture } from '../components/ClubPuzzlePicture';
import { Icon, type ClubMode } from '../components/KidsClubUi';
import { CLUB_LINES, type ClubLine } from '../../shared/kids-club-audio';

export function KidsClubHome({onChoose,heading,speaking,canListen,onListen,onSay}:{
  onChoose:(mode:ClubMode)=>void;heading:RefObject<HTMLHeadingElement>;speaking:boolean;canListen:boolean;onListen:()=>void;onSay:(line:ClubLine)=>void;
}) {
  return <main class="club-main club-home">
    <h1 ref={heading} tabIndex={-1}>Was möchtest du heute machen?</h1>
    <ClubCompanion woolItem="puzzle" onSay={onSay} state="welcome" text={CLUB_LINES.welcome} speaking={speaking} hero>
      {canListen&&<button class="club-secondary" onClick={onListen}><Icon name={speaking?'stop':'sound'}/>{speaking?'Stopp':'Anhören'}</button>}
    </ClubCompanion>
    <div class="club-home-choices" aria-label="Deine drei Spiele">
      <button class="club-home-card home-quiz" data-club-mode="quiz" onClick={()=>onChoose('quiz')} aria-label="Bibelrätsel">
        <span class="club-home-preview" aria-hidden="true"><span class="home-preview-content"><ClubPuzzlePicture storyId="noah"/><span class="home-answer-marks"><i/><i/><i><Icon name="check"/></i></span></span></span>
        <span class="club-home-card-copy"><b><Icon name="search"/>Bibelrätsel</b><span>Welches Bild passt?</span></span>
      </button>
      <button class="club-home-card home-puzzle" data-club-mode="puzzle" onClick={()=>onChoose('puzzle')} aria-label="Puzzle">
        <span class="club-home-preview" aria-hidden="true"><span class="home-preview-content"><ClubPuzzlePicture storyId="daniel"/><span class="home-puzzle-lines"/><span class="home-puzzle-piece"><Icon name="puzzle"/></span></span></span>
        <span class="club-home-card-copy"><b><Icon name="puzzle"/>Puzzle</b><span>Setze dein Bild zusammen.</span></span>
      </button>
      <button class="club-home-card home-paint" data-club-mode="paint" onClick={()=>onChoose('paint')} aria-label="Malwerkstatt">
        <span class="club-home-preview" aria-hidden="true"><span class="home-preview-content"><img src="/kids-club/painting/schaf-line-v1.png" alt="" width="1100" height="700"/><span class="home-paint-color"><img src="/kids-club/sheep-v2.webp" alt="" width="1100" height="700"/></span><span class="home-color-marks"><i/><i/><i/><i/></span></span></span>
        <span class="club-home-card-copy"><b><Icon name="paint"/>Malwerkstatt</b><span>Mach dein Bild bunt!</span></span>
      </button>
    </div>
  </main>;
}
