/** The approved upright Salomäh drawing, articulated with the original pixels.
 * Hooves stay hooves; the pose has no human hands or generated speech. */
export const UPRIGHT_SHEEP='/kids-club/club-sheep-upright-v1.webp';
const HEAD='M140 0H1108V620H825L755 640L450 646L300 640H140Z';

export function ClubSheepUpright({id,onLoad,onError}:{id:string;onLoad:()=>void;onError:()=>void}){
  const image=<image href={UPRIGHT_SHEEP} width="1108" height="1420" onLoad={onLoad} onError={onError}/>;
  const clip=(part:string)=>'url(#'+id+'-upright-'+part+')';
  return <svg class="club-sheep-upright" data-sheep-art x="190" y="-80" width="620" height="795" viewBox="0 0 1108 1420" overflow="visible">
    <defs>
      <clipPath id={id+'-upright-head'}><path d={HEAD}/></clipPath>
      <clipPath id={id+'-upright-left-arm'}><rect x="360" y="665" width="263" height="219" rx="25"/></clipPath>
      <clipPath id={id+'-upright-right-arm'}><rect x="690" y="640" width="255" height="164" rx="20"/></clipPath>
      <clipPath id={id+'-upright-left-leg'}><rect x="325" y="1110" width="205" height="265"/></clipPath>
      <clipPath id={id+'-upright-right-leg'}><rect x="550" y="1110" width="205" height="265"/></clipPath>
      <clipPath id={id+'-upright-eye-left'}><ellipse cx="557" cy="432" rx="55" ry="61"/></clipPath>
      <clipPath id={id+'-upright-eye-right'}><ellipse cx="771" cy="374" rx="45" ry="57"/></clipPath>
      <mask id={id+'-upright-body-mask'} maskUnits="userSpaceOnUse" x="0" y="0" width="1108" height="1420">
        <rect width="1108" height="1420" fill="white"/><path d={HEAD} fill="black"/>
        <rect x="360" y="665" width="263" height="219" rx="25" fill="black"/>
        <rect x="690" y="640" width="255" height="164" rx="20" fill="black"/>
        <rect y="1150" width="1108" height="270" fill="black"/>
      </mask>
      <mask id={id+'-upright-face-mask'} maskUnits="userSpaceOnUse" x="0" y="0" width="1108" height="1420">
        <rect width="1108" height="1420" fill="white"/>
        <ellipse cx="557" cy="432" rx="54" ry="60" fill="black"/><ellipse cx="771" cy="374" rx="44" ry="56" fill="black"/>
      </mask>
    </defs>
    <g class="club-sheep-upright-hind club-sheep-upright-hind-left" clip-path={clip('left-leg')}>{image}</g>
    <g class="club-sheep-upright-hind club-sheep-upright-hind-right" clip-path={clip('right-leg')}>{image}</g>
    <g class="club-sheep-upright-torso">
      <ellipse cx="589" cy="661" rx="160" ry="89" fill="#fff1dc"/>
      <ellipse cx="508" cy="777" rx="147" ry="120" fill="#fff1dc"/>
      <ellipse cx="727" cy="737" rx="78" ry="79" fill="#fff1dc"/>
      <g mask={clip('body-mask')}>{image}</g>
    </g>
    <g class="club-sheep-upright-arm club-sheep-upright-arm-left" clip-path={clip('left-arm')}>{image}</g>
    <g class="club-sheep-upright-arm club-sheep-upright-arm-right" clip-path={clip('right-arm')}>{image}</g>
    <g class="club-sheep-upright-head-pose"><g class="club-sheep-upright-head-idle" clip-path={clip('head')}>
      <ellipse cx="557" cy="432" rx="56" ry="62" fill="#f1c5d0"/><ellipse cx="771" cy="374" rx="46" ry="58" fill="#f1c5d0"/>
      <g mask={clip('face-mask')}>{image}</g>
      <g class="club-sheep-eye club-sheep-upright-eye-left" clip-path={clip('eye-left')}>{image}</g>
      <g class="club-sheep-eye club-sheep-upright-eye-right" clip-path={clip('eye-right')}>{image}</g>
      <g class="club-sheep-upright-lids" fill="none" stroke="#05293b" stroke-width="10" stroke-linecap="round">
        <path d="M520 441Q558 470 598 435"/><path d="M743 383Q772 405 803 375"/>
      </g>
    </g></g>
  </svg>;
}
