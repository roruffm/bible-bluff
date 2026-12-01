import type { ClubCountPicture, ClubPicture } from '../../shared/kids-club';

const answers='/kids-club/answers/';
const puzzles='/kids-club/puzzles/';

export const CLUB_ANSWER_UNITS={
  baskets:answers+'basket-unit-v3.webp',
  sheep:'/kids-club/club-sheep-v1.webp',
  friends:answers+'child-unit-v3.webp',
  bread:answers+'bread-unit-v3.webp',
  milk:answers+'milk-unit-v3.webp',
  fig:answers+'fig-unit-v3.webp',
  cheese:answers+'cheese-unit-v3.webp',
  dayNight:answers+'day-night-unit-v3.webp',
} as const;

export const CLUB_COMPOSED_PICTURES={
  'one-day':{kind:'calendar',days:1},
  'three-days':{kind:'calendar',days:3},
  'forty-days':{kind:'calendar',days:40},
  bread:{kind:'bread'},
  'three-breads-milk':{kind:'breadMilk'},
  'seven-figs-cheese':{kind:'figsCheese'},
  twins:{kind:'children',count:2},
  small:{kind:'children',count:1},
} as const;
export type ClubComposedPicture=keyof typeof CLUB_COMPOSED_PICTURES;

/** Exhaustive for the shared motif union; the event game's artwork stays separate. */
export const CLUB_ANSWER_SCENES={
  ark:puzzles+'ark-v2.webp',
  mary:answers+'mary-v3.webp',
  ship:puzzles+'ark-v2.webp',
  'ark-build':answers+'ark-build-v3.webp',
  nativity:puzzles+'manger-v2.webp',
  manger:puzzles+'manger-v2.webp',
  lion:puzzles+'lion-v2.webp',
  leaf:answers+'leaf-v3.webp',
  coin:puzzles+'coin-v2.webp',
  donkey:answers+'donkey-v3.webp',
  boat:answers+'boat-v3.webp',
  'calm-sea':puzzles+'boat-v2.webp',
  tree:puzzles+'tree-v2.webp',
  crown:answers+'crown-v3.webp',
  'coin-bread':answers+'coin-bread-v3.webp',
  'coin-pillow':answers+'coin-pillow-v3.webp',
  raven:answers+'raven-v3.webp',
  camel:answers+'camel-v3.webp',
  'five-breads-two-fish':puzzles+'five-breads-two-fish-v2.webp',
  runner:answers+'runner-v3.webp',
  sheep:'/kids-club/sheep-v2.webp',
  house:answers+'house-v3.webp',
  help:puzzles+'help-v3.webp',
  friends:puzzles+'friends-v2.webp',
  bed:answers+'bed-v3.webp',
  children:puzzles+'children-v2.webp',
  shepherd:answers+'shepherd-v3.webp',
  coins:answers+'coins-v3.webp',
  prayer:puzzles+'prayer-v2.webp',
  angel:answers+'angel-v3.webp',
  horse:answers+'horse-v3.webp',
  healed:answers+'healed-v3.webp',
} satisfies Record<Exclude<ClubPicture,ClubCountPicture|ClubComposedPicture>,string>;
