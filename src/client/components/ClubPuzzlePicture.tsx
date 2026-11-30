import { useId } from 'preact/hooks';

/** Puzzle artwork is separate from quiz answer cards. */
export const PUZZLE_PICTURES: Record<string, string> = {
  noah: '/kids-club/puzzles/ark-v2.webp',
  jona: '/kids-club/puzzles/prayer-v2.webp',
  petrus: '/kids-club/puzzles/coin-v2.webp',
  daniel: '/kids-club/puzzles/lion-v2.webp',
  teilen: '/kids-club/puzzles/five-breads-two-fish-v2.webp',
  sturm: '/kids-club/puzzles/boat-v2.webp',
  geburt: '/kids-club/puzzles/manger-v2.webp',
  zachaeus: '/kids-club/puzzles/tree-v2.webp',
  schaf: '/kids-club/sheep-v2.webp',
  helfen: '/kids-club/puzzles/help-v3.webp',
  freunde: '/kids-club/puzzles/friends-v2.webp',
  kinder: '/kids-club/puzzles/children-v2.webp',
};

export function ClubPuzzlePicture({storyId}:{storyId:string}) {
  const id=useId();
  return <svg class="kids-story-picture" viewBox="-11 -7 242 154" aria-hidden="true" data-puzzle-picture={storyId}>
    <defs><clipPath id={`${id}-puzzle-frame`}><rect width="220" height="140" rx="18"/></clipPath></defs>
    <image href={PUZZLE_PICTURES[storyId]} width="220" height="140" preserveAspectRatio="xMidYMid slice" clip-path={`url(#${id}-puzzle-frame)`}/>
    <rect width="220" height="140" rx="18" fill="none" stroke="#12324a" stroke-width="3.5"/>
  </svg>;
}
