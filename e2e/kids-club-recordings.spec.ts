import { expect, test, type Page } from '@playwright/test';

declare global { interface Window { clubPlayedRecordings:string[] } }
test.use({viewport:{width:1024,height:768},isMobile:false,hasTouch:true});
test.beforeEach(async({page})=>{
  // Observe real playback while preserving browser decoding, promises and ended events.
  await page.addInitScript(()=>{
    window.clubPlayedRecordings=[];
    const NativeAudio=window.Audio;
    window.Audio=class extends NativeAudio {
      constructor(src?:string){
        super(src);
        this.addEventListener('playing',()=>window.clubPlayedRecordings.push(new URL(this.src).pathname));
      }
    };
  });
});
const recording=(name:string)=>'/kids-club/audio/club-'+name+'.mp3';
const played=(page:Page)=>page.evaluate(()=>window.clubPlayedRecordings);
const stop=(page:Page)=>page.locator('.club-header').getByRole('button',{name:'Vorlesen stoppen',exact:true});

test('Kids Club recordings: welcome, story choice, success and next story play real supplied files',async({page})=>{
  await page.goto('/kids-club/?mode=quiz');
  await page.getByRole('button',{name:'Anhören',exact:true}).click();
  await expect(page.locator('.club-companion')).toHaveClass(/is-speaking/);
  await expect.poll(()=>played(page)).toContain(recording('welcome'));
  await stop(page).click();
  await expect(page.locator('.club-companion')).not.toHaveClass(/is-speaking/);
  await page.getByRole('button',{name:'Geschichte wählen',exact:true}).click();
  await expect.poll(()=>played(page)).toContain(recording('choose-story'));
  await page.getByRole('button',{name:'Alle an Bord!',exact:true}).click();
  await expect(stop(page)).toHaveCount(0);
  await page.getByRole('button',{name:'Bild 1: Noah',exact:true}).click();
  await expect.poll(()=>played(page)).toContain(recording('correct'));
  await expect.poll(()=>played(page),{timeout:10000}).toContain(recording('choose-next'));
  await expect(page.locator('.club-companion')).toHaveClass(/is-speaking/);
  await expect(page.locator('.club-companion')).not.toHaveClass(/is-speaking/,{timeout:10000});
  expect(await played(page)).toEqual(['welcome','choose-story','correct','choose-next'].map(recording));
  await expect(page.getByText('Der Ton konnte gerade nicht starten.',{exact:false})).toHaveCount(0);
});

test('Kids Club recordings: stopping a success cancels the queued next line; mute keeps missing clips silent',async({page})=>{
  await page.goto('/kids-club/?mode=quiz');
  await page.getByRole('button',{name:'Geschichte wählen',exact:true}).click();
  await page.getByRole('button',{name:'Alle an Bord!',exact:true}).click();
  await page.getByRole('button',{name:'Bild 1: Noah',exact:true}).click();
  await expect.poll(()=>played(page)).toContain(recording('correct'));
  await stop(page).click();
  // Wait beyond the success recording's real duration to catch late queued playback.
  await page.waitForTimeout(3800);
  expect(await played(page)).not.toContain(recording('choose-next'));
  await page.getByRole('button',{name:'Menü',exact:true}).click();
  await page.getByRole('button',{name:'Vorlesen: an',exact:true}).click();
  const before=await played(page);
  await page.getByRole('button',{name:'Geschichte wählen',exact:true}).click();
  await page.getByRole('button',{name:'Im großen Fisch',exact:true}).click();
  await page.getByRole('button',{name:'Bild 3: 3 Tage',exact:true}).click();
  await expect(page.getByRole('heading',{name:'3 Tage',exact:true})).toBeVisible();
  expect(await played(page)).toEqual(before);
  await expect(stop(page)).toHaveCount(0);
  await expect(page.getByText('Der Ton konnte gerade nicht starten.',{exact:false})).toHaveCount(0);
});

test('Kids Club recordings: short puzzle instructions and finished-puzzle recording can play, stop and replay',async({page})=>{
  await page.goto('/kids-club/?mode=puzzle');
  await page.getByRole('button',{name:'Alle an Bord!',exact:true}).click();
  await expect.poll(()=>played(page)).toContain(recording('puzzle-intro'));
  await stop(page).click();
  await page.getByRole('button',{name:'Puzzle erklären',exact:true}).click();
  await expect.poll(async()=>(await played(page)).filter(p=>p===recording('puzzle-intro')).length).toBe(2);
  await page.getByRole('button',{name:'Bild ansehen',exact:true}).click();
  await expect(stop(page)).toHaveCount(0);
  await page.getByRole('button',{name:'Weiterpuzzeln',exact:true}).click();
  for(let i=0;i<4;i++)await page.getByRole('button',{name:'Hilf mir!',exact:true}).click();
  await expect.poll(()=>played(page)).toContain(recording('puzzle-done'));
  await expect(page.locator('.puzzle-success>.club-companion')).toHaveClass(/is-speaking/);
  await expect(stop(page)).toHaveCount(0,{timeout:10000});
  await page.getByRole('button',{name:'Puzzle erklären',exact:true}).click();
  await expect.poll(async()=>(await played(page)).filter(p=>p===recording('puzzle-done')).length).toBe(2);
  await page.getByRole('button',{name:'Zur Auswahl',exact:true}).click();
  await expect(stop(page)).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollHeight-innerHeight)).toBe(0);
});

for(const width of [320,390])test('Kids Club recordings: audio controls fit a '+width+'px phone',async({page})=>{
  await page.setViewportSize({width,height:844});
  await page.goto('/kids-club/?mode=quiz');
  await page.getByRole('button',{name:'Anhören',exact:true}).click();
  await expect(stop(page)).toBeVisible();
  const outside=await page.locator('.club-header button').evaluateAll(buttons=>buttons.some(button=>{
    const box=button.getBoundingClientRect();return box.left<0||box.right>innerWidth;
  }));
  expect(outside).toBe(false);
  await stop(page).click();
});
