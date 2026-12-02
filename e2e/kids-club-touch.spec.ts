import { expect,test } from '@playwright/test';

test.use({viewport:{width:390,height:844},hasTouch:true});

test('touching the map sheep cycles four surprises without choosing a story or changing progress',async({page})=>{
  await page.goto('/kids-club/?mode=quiz');
  const pet=page.getByRole('button',{name:'Salomäh streicheln',exact:true});
  await expect(pet).toBeVisible();
  const before=await page.evaluate(()=>JSON.stringify({...localStorage}));
  const sheep=page.locator('.club-map .club-sheep'),reactions:string[]=[];
  for(let i=0;i<4;i++){
    await pet.tap();
    await expect(sheep).toHaveAttribute('data-sheep-touch',/^(look|sneeze|shake|leap)$/);
    reactions.push((await sheep.getAttribute('data-sheep-touch'))!);
    await expect(sheep).toHaveAttribute('data-sheep-pose','all-fours');
    await expect(sheep.locator('.club-sheep-leg')).toHaveCount(4);
  }
  expect(new Set(reactions).size).toBe(4);
  expect(await page.evaluate(()=>JSON.stringify({...localStorage}))).toBe(before);
  await expect(page.getByRole('heading',{name:'Deine Abenteuerkarte',exact:true})).toBeVisible();
  // Selecting a story cancels the independent touch target during the travel animation.
  await page.getByRole('button',{name:'Alle an Bord!',exact:true}).tap();
  await expect(page.getByRole('heading',{name:'Wer fuhr mit den Tieren auf der Arche?',exact:true})).toBeVisible();
  await expect(pet).toBeVisible();
  await expect(page.locator('.club-sheep')).not.toHaveAttribute('data-sheep-touch',/.+/);
});

test('petting during a recording leaves the recording and speech bubble intact',async({page})=>{
  await page.goto('/kids-club/');
  const copy=page.locator('.club-companion-copy');
  const text=await copy.innerText();
  await page.getByRole('button',{name:'Anhören',exact:true}).click();
  await expect(page.getByRole('button',{name:'Vorlesen stoppen',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Salomäh streicheln',exact:true}).tap();
  await expect(page.getByRole('button',{name:'Vorlesen stoppen',exact:true})).toBeVisible();
  await expect(copy).toHaveText(text);
  await expect(page.locator('.club-sheep')).toHaveAttribute('data-sheep-touch',/look|sneeze|shake|leap/);
});

test('reduced motion gives readable touch feedback with all four legs and no jump or shake animation',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/kids-club/');
  const pet=page.getByRole('button',{name:'Salomäh streicheln',exact:true}),sheep=page.locator('.club-sheep');
  await pet.press('Space');
  await expect(sheep.locator('[role=status]')).toHaveText(/^Salomäh /);
  await expect(sheep.locator('.club-sheep-leg')).toHaveCount(4);
  expect(await sheep.locator('.club-sheep-hop').evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
  expect(await sheep.locator('.club-sheep-touch-gaze').evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
});
