import { expect,test } from '@playwright/test';
import { CLUB_STATIONS } from '../src/shared/kids-club';

test.use({hasTouch:true});
test.beforeEach(async({page})=>{await page.emulateMedia({reducedMotion:'reduce'});});

for(const viewport of [{width:390,height:844},{width:1024,height:768}])test('workshop selections keep all twelve stories reachable at '+viewport.width+'px',async({page})=>{
  await page.setViewportSize(viewport);
  for(const mode of ['puzzle','paint']){
    await page.goto('/kids-club/?mode='+mode);
    const seen:string[]=[];
    for(let i=0;i<CLUB_STATIONS.length;i++){
      await expect.poll(()=>page.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight])).toEqual([0,0]);
      seen.push(...await page.locator('[data-workshop-story]').evaluateAll(els=>els.map(el=>el.getAttribute('data-workshop-story')!)));
      const next=page.getByRole('button',{name:'Nächste Seite',exact:true});
      if(await next.isDisabled())break;
      await next.click();
    }
    expect(seen).toEqual(CLUB_STATIONS.map(s=>s.id));
  }
});

test('a puzzle box reopens the saved pieces for its selected difficulty',async({page})=>{
  await page.goto('/kids-club/?mode=puzzle');
  await page.getByRole('button',{name:'6 Teile Mittel',exact:true}).click();
  await page.getByRole('button',{name:'Alle an Bord!',exact:true}).click();
  await expect(page.locator('.puzzle-slot')).toHaveCount(6);
  await page.getByRole('button',{name:'Hilf mir!',exact:true}).click();
  await page.getByRole('button',{name:'Zur Auswahl',exact:true}).click();
  await expect(page.locator('[data-workshop-story=noah]')).toContainText('1 / 6 Teile');
  await page.getByRole('button',{name:'Alle an Bord!',exact:true}).click();
  await expect(page.locator('.puzzle-slot.is-placed')).toHaveCount(1);
});

test('the book renders saved colors at full resolution and reopens the same picture',async({page})=>{
  await page.goto('/kids-club/?mode=paint');
  await page.getByRole('button',{name:'Alle an Bord!',exact:true}).click();
  const picture=page.locator('canvas[data-paint-ready=true]');
  await expect(picture).toBeVisible();
  await page.getByRole('button',{name:'Rot',exact:true}).click();
  const box=(await picture.boundingBox())!;
  await picture.click({position:{x:box.width*440/1100,y:box.height*390/700}});
  const pixel=await picture.evaluate(el=>Array.from((el as HTMLCanvasElement).getContext('2d')!.getImageData(440,390,1,1).data));
  expect(pixel[0]).toBeGreaterThan(pixel[1]*2);
  await page.getByRole('button',{name:'Zur Auswahl',exact:true}).click();
  const pagePreview=page.locator('[data-workshop-story=noah]');
  await expect(pagePreview).toContainText('Schon angefangen');
  await expect(pagePreview.locator('canvas')).toBeVisible();
  await expect.poll(()=>pagePreview.locator('canvas').evaluate(el=>Array.from((el as HTMLCanvasElement).getContext('2d')!.getImageData(440,390,1,1).data))).toEqual(pixel);
  await page.getByRole('button',{name:'Alle an Bord!',exact:true}).click();
  await expect(picture).toBeVisible();
  expect(await picture.evaluate(el=>Array.from((el as HTMLCanvasElement).getContext('2d')!.getImageData(440,390,1,1).data))).toEqual(pixel);
});
