import { expect, test, type Page } from '@playwright/test';
import { CLUB_STATIONS, freshClubGame, updateClubGame } from '../src/shared/kids-club';
import { CLUB_STORAGE } from '../src/shared/kids-club-storage';
import { freshClubStories } from '../src/shared/kids-club-stories';

test.use({ isMobile:false, hasTouch:true });
test.beforeEach(async({page})=>{await page.emulateMedia({reducedMotion:'reduce'});});
const viewports=[{width:1024,height:768},{width:1280,height:800},{width:768,height:1024},{width:600,height:800},{width:960,height:540},{width:1024,height:600}];

async function fits(page:Page){
  await expect(page.locator('.club-tablet')).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>({
    x:Math.max(document.body.scrollWidth,document.documentElement.scrollWidth)-innerWidth,
    y:Math.max(document.body.scrollHeight,document.documentElement.scrollHeight)-innerHeight
  }))).toEqual({x:0,y:0});
  const outside=await page.locator('.club-header button, .club-main button').evaluateAll(buttons=>buttons.filter(el=>{
    const r=el.getBoundingClientRect();
    return r.width>0&&r.height>0&&(r.left < -1||r.top < -1||r.right>innerWidth+1||r.bottom>innerHeight+1);
  }).map(el=>el.getAttribute('aria-label')||el.textContent));
  expect(outside,'all game controls fit without scrolling').toEqual([]);
}
async function galleryPages(page:Page,selector:string){
  const titles:string[]=[];
  for(let i=0;i<CLUB_STATIONS.length;i++){
    await fits(page);
    titles.push(...await page.locator(selector).evaluateAll(els=>els.map(el=>el.getAttribute('aria-label')||el.querySelector('b')!.textContent!)));
    const next=page.getByRole('button',{name:'Nächste Seite',exact:true});
    if(!await next.count()||await next.isDisabled())break;
    await next.click();
  }
  expect(titles).toEqual(CLUB_STATIONS.map(s=>s.title));
}

for(const viewport of viewports)test('Kids Club tablet '+viewport.width+'×'+viewport.height+': quiz and puzzle fit the screen',async({page})=>{
  await page.setViewportSize(viewport);
  await page.goto('/kids-club/?mode=quiz');
  await fits(page);
  await page.getByRole('button',{name:'Los geht’s!',exact:true}).click();
  await expect(page.locator('.club-answer')).toHaveCount(3);
  await fits(page);
  await page.getByRole('button',{name:'Bild 2: Maria',exact:true}).click();
  await fits(page);
  await page.getByRole('button',{name:'Hilf mir!',exact:true}).click();
  await expect(page.getByRole('dialog',{name:'Salomäh hilft dir'})).toBeVisible();
  await page.getByRole('button',{name:'Weiter rätseln',exact:true}).click();
  await page.getByRole('button',{name:'Geschichte lesen',exact:true}).click();
  await expect(page.getByRole('dialog',{name:'Alle an Bord!'})).toBeVisible();
  await page.getByRole('button',{name:'Weiter rätseln',exact:true}).click();
  await fits(page);
  await page.getByRole('button',{name:'Bild 1: Noah',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Noah',exact:true})).toBeVisible();
  await fits(page);
  await page.getByRole('button',{name:'Salomäh erzählt mehr',exact:true}).click();
  await expect(page.getByRole('dialog',{name:'Salomäh erzählt mehr'})).toBeVisible();
  await page.getByRole('button',{name:'Weiterspielen',exact:true}).click();
  await page.getByRole('button',{name:'Menü',exact:true}).click();
  await page.getByRole('button',{name:'Geschichte wählen',exact:true}).click();
  await galleryPages(page,'.club-story-card');
  await page.getByRole('button',{name:'Kinder sind willkommen',exact:true}).click();
  await expect(page.getByRole('heading',{name:CLUB_STATIONS[11].discover.question,exact:true})).toBeVisible();
  await fits(page);

  await page.getByRole('button',{name:'Menü',exact:true}).click();
  await page.getByRole('dialog').getByRole('button',{name:'Puzzle',exact:true}).click();
  await galleryPages(page,'.puzzle-picture');
  await page.getByRole('button',{name:'Kinder sind willkommen',exact:true}).click();
  await expect(page.locator('.puzzle-slot')).toHaveCount(4);
  await fits(page);
  await page.getByRole('button',{name:'Zur Auswahl',exact:true}).click();
  // Returning to an unfinished picture adds a resume control; it must still fit.
  await fits(page);
  await page.getByRole('button',{name:'6 Teile Mittel',exact:true}).click();
  await page.locator('.puzzle-picture').first().click();
  await expect(page.locator('.puzzle-slot')).toHaveCount(6);
  await fits(page);
  await page.getByRole('button',{name:'Zur Auswahl',exact:true}).click();
  await page.getByRole('button',{name:'12 Teile Knifflig',exact:true}).click();
  await page.locator('.puzzle-picture').first().click();
  await expect(page.locator('.puzzle-piece')).toHaveCount(12);
  await fits(page);
  const targets=await page.locator('.puzzle-slot,.puzzle-piece').evaluateAll(els=>els.map(el=>{const r=el.getBoundingClientRect();return {width:r.width,height:r.height};}));
  expect(targets.every(t=>t.width>=44&&t.height>=44),'pieces and slots remain easy to tap').toBe(true);
  await page.getByRole('button',{name:'Bild ansehen',exact:true}).click();
  await expect(page.getByRole('dialog',{name:'So sieht dein Bild aus'})).toBeVisible();
  await page.getByRole('button',{name:'Weiterpuzzeln',exact:true}).click();
  for(let i=0;i<12;i++)await page.getByRole('button',{name:'Hilf mir!',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Dein Bild ist fertig!',exact:true})).toBeVisible();
  await fits(page);
  await page.getByRole('button',{name:'Salomäh erzählt mehr',exact:true}).click();
  await expect(page.getByRole('dialog',{name:'Salomäh erzählt mehr'})).toBeVisible();
  await page.getByRole('button',{name:'Weiterspielen',exact:true}).click();
  await fits(page);
});

test('Kids Club tablet: all question and result texts fit, including the finale and rotation',async({page})=>{
  test.setTimeout(180_000);
  await page.setViewportSize({width:960,height:540});
  await page.goto('/kids-club/?mode=quiz');
  for(const level of ['discover','detective'] as const){
    for(let step=0;step<CLUB_STATIONS.length;step++){
      const game={...freshClubGame(level),step,stars:Array.from({length:step},()=>3)};
      await page.evaluate(({game,keys,stories})=>{
        localStorage.setItem(keys.quiz,JSON.stringify(game));
        localStorage.setItem(keys.stories,JSON.stringify(stories));
      },{game,keys:CLUB_STORAGE,stories:freshClubStories()});
      await page.reload();
      await page.getByRole('button',{name:/Los geht’s!|Weiterspielen/}).click();
      await fits(page);
      const riddle=CLUB_STATIONS[step][level];
      await page.locator('.club-answer').nth(riddle.correct).click();
      await expect(page.locator('.club-result')).toBeVisible();
      await fits(page);
    }
  }
  await page.getByRole('button',{name:'Geschafft!',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Geschafft!',exact:true})).toBeVisible();
  await fits(page);
  await page.setViewportSize({width:600,height:800});
  await fits(page);
  // Saved progress survives rotation; the gallery still shows the correct story.
  await page.getByRole('button',{name:'Geschichte wählen',exact:true}).click();
  await page.getByRole('button',{name:'Nächste Seite',exact:true}).click();
  await page.getByRole('button',{name:'Nächste Seite',exact:true}).click();
  await page.setViewportSize({width:1024,height:768});
  await fits(page);
  await page.getByRole('button',{name:'Kinder sind willkommen',exact:true}).click();
  await expect(page.getByRole('heading',{name:CLUB_STATIONS[11].discover.question,exact:true})).toBeVisible();
  await fits(page);
});
