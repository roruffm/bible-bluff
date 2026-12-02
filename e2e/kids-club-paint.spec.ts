import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { CLUB_STATIONS } from '../src/shared/kids-club';
import { CLUB_STORAGE } from '../src/shared/kids-club-storage';

test.use({isMobile:false,hasTouch:true,viewport:{width:1024,height:768}});
test.setTimeout(30_000);
test.beforeEach(async({page})=>{await page.emulateMedia({reducedMotion:'reduce'});});

async function openPicture(page:Page,title:string){
  await expect(page.locator('.paint-gallery')).toBeVisible();
  const previous=page.getByRole('button',{name:'Vorige Seite',exact:true});
  while(await previous.count()&&await previous.isEnabled())await previous.click();
  for(let i=0;i<CLUB_STATIONS.length;i++){
    const picture=page.getByRole('button',{name:title,exact:true});
    if(await picture.count()){await picture.click();break;}
    await page.getByRole('button',{name:'Nächste Seite',exact:true}).click();
  }
  await expect(page.locator('canvas[data-paint-ready="true"]')).toBeVisible();
}
async function pixel(page:Page,x=440,y=390){
  return page.locator('canvas').evaluate((canvas,point)=>Array.from((canvas as HTMLCanvasElement).getContext('2d')!.getImageData(point.x,point.y,1,1).data),{x,y});
}
async function dab(page:Page){
  const canvas=page.locator('canvas'),box=(await canvas.boundingBox())!;
  await canvas.click({position:{x:box.width*440/1100,y:box.height*390/700}});
}
async function fits(page:Page){
  await expect.poll(()=>page.evaluate(()=>({x:document.documentElement.scrollWidth-innerWidth,y:document.documentElement.scrollHeight-innerHeight}))).toEqual({x:0,y:0});
  expect(await page.locator('.club-header button,.club-main button,.paint-paper').evaluateAll(elements=>elements.filter(el=>{
    const b=el.getBoundingClientRect();return b.width&&b.height&&(b.left< -1||b.top< -1||b.right>innerWidth+1||b.bottom>innerHeight+1);
  }).map(el=>el.getAttribute('aria-label')||el.textContent)),'every control stays on screen').toEqual([]);
}

test('painting: fills stay inside outlines, undo, redo, eraser, reload and real PNG export',async({page})=>{
  await page.goto('/kids-club/?mode=paint');
  await openPicture(page,'Ein Schaf fehlt!');
  const original=await pixel(page),face=await pixel(page,700,300),outline=await pixel(page,95,150);
  await page.getByRole('button',{name:'Rot',exact:true}).click();
  await dab(page);
  await expect.poll(()=>pixel(page)).not.toEqual(original);
  const colored=await pixel(page);
  expect(colored[0]).toBeGreaterThan(colored[1]*2);
  expect(await pixel(page,700,300)).toEqual(face);
  expect(await pixel(page,95,150)).toEqual(outline);
  await page.getByRole('button',{name:'Letzte Farbe rückgängig',exact:true}).click();
  expect(await pixel(page)).toEqual(original);
  await page.getByRole('button',{name:'Farbe wiederholen',exact:true}).click();
  expect(await pixel(page)).toEqual(colored);
  await page.getByRole('button',{name:'Radierer',exact:true}).click();
  await dab(page);
  expect(await pixel(page)).toEqual(original);
  await page.getByRole('button',{name:'Letzte Farbe rückgängig',exact:true}).click();
  await page.reload();
  await expect(page.locator('canvas[data-paint-ready="true"]')).toBeVisible();
  expect(await pixel(page)).toEqual(colored);
  const download=page.waitForEvent('download');
  await page.getByRole('button',{name:'Bild speichern',exact:true}).click();
  const file=await download,bytes=await readFile((await file.path())!);
  expect(file.suggestedFilename()).toBe('biblebluff-malwerkstatt-schaf.png');
  expect(bytes.subarray(0,8)).toEqual(Buffer.from([137,80,78,71,13,10,26,10]));
  expect([bytes.readUInt32BE(16),bytes.readUInt32BE(20)]).toEqual([1100,700]);
  await fits(page);
  await page.getByRole('button',{name:'Neu ausmalen',exact:true}).click();
  await page.getByRole('button',{name:'Weitermalen',exact:true}).click();
  expect(await pixel(page)).toEqual(colored);
  await page.getByRole('button',{name:'Neu ausmalen',exact:true}).click();
  await page.getByRole('button',{name:'Ja, neu ausmalen',exact:true}).click();
  expect(await pixel(page)).toEqual(original);
  await page.getByRole('button',{name:'Letzte Farbe rückgängig',exact:true}).click();
  expect(await pixel(page)).toEqual(colored);
  await page.getByRole('button',{name:'Zur Auswahl',exact:true}).click();
  await openPicture(page,'Alle an Bord!');
  await page.getByRole('button',{name:'Zur Auswahl',exact:true}).click();
  await openPicture(page,'Ein Schaf fehlt!');
  expect(await pixel(page)).toEqual(colored);
});

for(const viewport of [{width:1024,height:768},{width:1280,height:800},{width:768,height:1024},{width:600,height:800},{width:960,height:540},{width:1024,height:600}])test('painting tablet '+viewport.width+'×'+viewport.height+': gallery, tools and picture fit',async({page})=>{
  await page.setViewportSize(viewport);
  await page.goto('/kids-club/?mode=paint');
  const titles:string[]=[];
  for(let i=0;i<CLUB_STATIONS.length;i++){
    await fits(page);
    titles.push(...await page.locator('.paint-picture').evaluateAll(elements=>elements.map(el=>el.getAttribute('aria-label')!)));
    const next=page.getByRole('button',{name:'Nächste Seite',exact:true});
    if(!await next.count()||await next.isDisabled())break;
    await next.click();
  }
  expect(titles).toEqual(CLUB_STATIONS.map(s=>s.title));
  await page.locator('.paint-picture').last().click();
  await expect(page.locator('canvas[data-paint-ready="true"]')).toBeVisible();
  await fits(page);
  expect(await page.locator('.paint-swatch').evaluateAll(els=>els.every(el=>{const b=el.getBoundingClientRect();return b.width>=44&&b.height>=44;}))).toBe(true);
  await page.locator('canvas').press('Enter');
  await page.getByRole('button',{name:'Bild speichern',exact:true}).click();
  await fits(page);
  await page.getByRole('button',{name:'Geschichte',exact:true}).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button',{name:'Weitermalen',exact:true}).click();
  await fits(page);
});

test('painting: all twelve source pictures load; reset for a new child clears paints and modes still work',async({page})=>{
  await page.goto('/kids-club/?mode=paint');
  for(const station of CLUB_STATIONS){
    await openPicture(page,station.title);
    await page.locator('canvas').press('Enter');
    await page.getByRole('button',{name:'Zur Auswahl',exact:true}).click();
  }
  expect(await page.evaluate(key=>Object.keys(JSON.parse(localStorage.getItem(key)!).pages).length,CLUB_STORAGE.paint)).toBe(12);
  await page.getByRole('button',{name:'Menü',exact:true}).click();
  await page.getByRole('button',{name:'Für ein neues Kind starten',exact:true}).click();
  await page.getByRole('button',{name:'Ja, alles zurücksetzen',exact:true}).click();
  expect(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)!).pages,CLUB_STORAGE.paint)).toEqual({});
  await page.getByRole('button',{name:'Malwerkstatt',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Salomähs Malbuch',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Puzzle',exact:true}).click();
  await expect(page.locator('.puzzle-picture').first()).toBeVisible();
  await page.getByRole('button',{name:'Bibelrätsel',exact:true}).click();
  await page.getByRole('button',{name:'Los geht’s!',exact:true}).click();
  await expect(page.locator('.club-answer')).toHaveCount(3);
});
