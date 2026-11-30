export const PAINT_PAGES:Record<string,{src:string;thought:string}> = Object.fromEntries(Object.entries({
  noah:'Bei Gott ist jedes Tier wichtig. Auch kleine Tiere haben ihren Platz.',
  jona:'Du kannst Gott überall etwas erzählen. Jona betete sogar im Fisch.',
  petrus:'Jesus wusste, was Petrus brauchte. Du darfst Jesus auch deine Sorgen sagen.',
  daniel:'Daniel vertraute Gott. Du darfst Gott erzählen, wenn du Angst hast.',
  teilen:'Der Junge teilte sein Essen. Mit anderen zu teilen kann Freude machen.',
  sturm:'Die Freunde sagten Jesus, dass sie Angst hatten. Du darfst ihm deine Sorgen erzählen.',
  geburt:'Jesus kam als kleines Baby zu uns. Auch die Kleinsten sind Gott wichtig.',
  zachaeus:'Jesus sah Zachäus im Baum. Er nahm sich Zeit für ihn.',
  schaf:'Auch ein einzelnes Schaf ist dem Hirten wichtig. Er sucht es und freut sich, als er es findet.',
  helfen:'Der Helfer ließ den Mann nicht allein. Wem kannst du heute etwas Gutes tun?',
  freunde:'Die Freunde gaben nicht auf. Gemeinsam konnten sie ihrem Freund helfen.',
  kinder:'Jesus freut sich über die Kinder. Auch du bist bei ihm willkommen.',
}).map(([id,thought])=>[id,{src:'/kids-club/painting/'+id+'-line-v1.png',thought}]));
