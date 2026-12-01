import { expect, test, type Page } from '@playwright/test';

test.use({viewport:{width:1024,height:768},isMobile:false,hasTouch:true});
test.beforeEach(async({page})=>{await page.emulateMedia({reducedMotion:'reduce'});});

async function sheepOnly(page:Page){
  await expect(page.locator('.club-sheep-picture').first()).toBeVisible();
  await expect(page.locator('.club-sheep').first()).toHaveAttribute('data-sheep-ready','true');
  await expect(page.locator('.club-companion-name').first()).toHaveText('Salomäh');
  await expect(page.locator('.club .bluff-professor')).toHaveCount(0);
  await expect(page.getByText('Professor',{exact:false})).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Anhören',exact:true})).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Vorlesen stoppen',exact:true})).toHaveCount(0);
}

test('the sheep guides quiz and help without requesting the former Professor recordings',async({page})=>{
  const recordings:string[]=[];
  page.on('request',request=>{if(request.url().includes('/kids-club/audio/'))recordings.push(request.url());});
  await page.goto('/kids-club/');
  await sheepOnly(page);
  await expect(page.getByText('Hallo! Ich bin Salomäh, dein Bibelschaf.',{exact:false})).toBeVisible();
  await page.getByRole('button',{name:'Bibelrätsel',exact:true}).click();
  await sheepOnly(page);
  await page.getByRole('button',{name:'Los geht’s!',exact:true}).click();
  await sheepOnly(page);
  await page.getByRole('button',{name:'Hilf mir!',exact:true}).click();
  await expect(page.getByRole('dialog',{name:'Salomäh hilft dir',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Weiter rätseln',exact:true}).click();
  await page.getByRole('button',{name:'Bild 1: Noah',exact:true}).click();
  await sheepOnly(page);
  await page.getByRole('button',{name:'Salomäh erzählt mehr',exact:true}).click();
  await expect(page.getByRole('dialog',{name:'Salomäh erzählt mehr',exact:true})).toBeVisible();
  // The extra explanation stays text-only, as requested, without a second mascot.
  await expect(page.getByRole('dialog').locator('.club-companion-figure')).toHaveCount(0);
  expect(recordings).toEqual([]);
});

test('the sheep accompanies a complete puzzle and the painting workshop',async({page})=>{
  const recordings:string[]=[];
  page.on('request',request=>{if(request.url().includes('/kids-club/audio/'))recordings.push(request.url());});
  await page.goto('/kids-club/?mode=puzzle');
  await sheepOnly(page);
  await page.getByRole('button',{name:'Alle an Bord!',exact:true}).click();
  await sheepOnly(page);
  for(let i=0;i<4;i++)await page.getByRole('button',{name:'Hilf mir!',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Dein Bild ist fertig!',exact:true})).toBeVisible();
  await sheepOnly(page);
  await page.getByRole('button',{name:'Start',exact:true}).click();
  await page.getByRole('button',{name:'Malwerkstatt',exact:true}).click();
  await sheepOnly(page);
  await page.getByRole('button',{name:'Alle an Bord!',exact:true}).click();
  await expect(page.locator('canvas[data-paint-ready="true"]')).toBeVisible();
  await sheepOnly(page);
  expect(recordings).toEqual([]);
});

test('greeting the sheep rotates its replies without changing the saved game',async({page})=>{
  await page.goto('/kids-club/');
  await sheepOnly(page);
  const progress=await page.evaluate(()=>JSON.stringify({...localStorage}));
  const greet=page.getByRole('button',{name:'Salomäh Hallo sagen',exact:true});
  for(const line of ['Mäh, hallo! Schön, dass du da bist!','Mähoment mal! Hast du mein Puzzleteil gesehen?','Meine Ohren sind bereit. Wo führt unser Abenteuer hin?']){
    await greet.click();
    await expect(page.locator('.club-companion-copy')).toHaveText(line);
    await expect(page.locator('.club-sheep')).toHaveAttribute('data-sheep-mood','playful');
    await expect(page.locator('.club-sheep')).toHaveAttribute('data-sheep-ready','true');
  }
  expect(await page.evaluate(()=>JSON.stringify({...localStorage}))).toBe(progress);
  await page.getByRole('button',{name:'Bibelrätsel',exact:true}).click();
  await expect(page.getByText('Meine Ohren sind bereit. Wo führt unser Abenteuer hin?',{exact:true})).toHaveCount(0);
  // Reduced-motion users retain the greeting and readable feedback with still artwork.
  expect(await page.locator('.club-sheep-eye').first().evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
});


test('Salomäh wool discoveries rotate through all three objects without altering progress and reset for a new child',async({page})=>{
  await page.goto('/kids-club/');
  await sheepOnly(page);
  const progress=await page.evaluate(()=>JSON.stringify({...localStorage}));
  const greet=page.getByRole('button',{name:'Salomäh Hallo sagen',exact:true});
  for(const [item,label] of [['puzzle','Puzzleteil'],['leaf','Blatt'],['brush','Pinsel']] as const){
    const prop=page.getByRole('button',{name:'Salomähs '+label+' in der Wolle finden',exact:true});
    await expect(prop).toBeVisible();
    const box=(await prop.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(44);expect(box.height).toBeGreaterThanOrEqual(44);
    await prop.click();
    await expect(page.locator('.club-companion')).toHaveAttribute('data-wool-found','true');
    await expect(page.locator('.club-companion-copy')).toContainText('Wolle');
    await expect(page.locator('.club-sheep')).toHaveAttribute('data-sheep-mood','happy');
    expect(await page.evaluate(()=>JSON.stringify({...localStorage}))).toBe(progress);
    if(item!=='brush')await greet.click();
  }
  await page.getByRole('button',{name:'Menü',exact:true}).click();
  await page.getByRole('button',{name:'Für ein neues Kind starten',exact:true}).click();
  await page.getByRole('button',{name:'Ja, alles zurücksetzen',exact:true}).click();
  await expect(page.getByRole('button',{name:'Salomähs Puzzleteil in der Wolle finden',exact:true})).toBeVisible();
  await expect(page.locator('.club-companion')).toHaveAttribute('data-wool-found','false');
  await expect(page.locator('.club-companion-copy')).toContainText('Hallo! Ich bin Salomäh');
});

test('Salomäh sniffs a puzzle piece, relaxes for a story and celebrates the discovery with its own words',async({page})=>{
  await page.goto('/kids-club/?mode=puzzle');
  await page.getByRole('button',{name:'Alle an Bord!',exact:true}).click();
  await expect(page.locator('.club-sheep')).toHaveAttribute('data-sheep-mood','sniff');
  await expect(page.locator('.club-sheep-sniff-piece')).toBeVisible();
  const piece=Number(await page.locator('.puzzle-piece').first().getAttribute('data-piece'));
  await page.locator('.puzzle-piece').first().click();
  await expect(page.locator('.club-companion-copy')).toContainText('Mähoment mal!');
  await page.locator('[data-puzzle-slot="'+piece+'"]').click();
  await expect(page.locator('.club-sheep')).toHaveAttribute('data-sheep-mood','proud');
  expect(await page.locator('.club-sheep-curl').evaluate(el=>getComputedStyle(el).transform)).not.toBe('none');
  await page.getByRole('button',{name:'Start',exact:true}).click();
  await page.getByRole('button',{name:'Bibelrätsel',exact:true}).click();
  await page.getByRole('button',{name:'Los geht’s!',exact:true}).click();
  await page.getByRole('button',{name:'Geschichte lesen',exact:true}).click();
  await expect(page.getByRole('dialog').locator('.club-sheep')).toHaveAttribute('data-sheep-mood','cozy');
  await page.getByRole('button',{name:'Weiter rätseln',exact:true}).click();
  await page.getByRole('button',{name:'Bild 1: Noah',exact:true}).click();
  await expect(page.locator('.club-companion-copy')).toContainText('Das haben wir zusammen rausgefunden!');
});
