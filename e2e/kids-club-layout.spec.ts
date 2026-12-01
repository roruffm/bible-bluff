import { expect, test, type Page } from '@playwright/test';

test.use({isMobile:false,hasTouch:true});
test.setTimeout(45_000);
test.beforeEach(async({page})=>{await page.emulateMedia({reducedMotion:'reduce'});});
const sizes=[{width:1363,height:936},{width:1200,height:720},{width:600,height:780},{width:1024,height:768},{width:1280,height:800},{width:768,height:1024},{width:600,height:800},{width:960,height:540},{width:1024,height:600}];
async function fits(page:Page){
  await expect.poll(()=>page.evaluate(()=>({x:document.documentElement.scrollWidth-innerWidth,y:document.documentElement.scrollHeight-innerHeight}))).toEqual({x:0,y:0});
  expect(await page.locator('.club-header button,.club-main button').evaluateAll(elements=>elements.filter(el=>{
    const r=el.getBoundingClientRect();return r.width&&r.height&&(r.left< -1||r.top< -1||r.right>innerWidth+1||r.bottom>innerHeight+1);
  }).map(el=>el.getAttribute('aria-label')||el.textContent))).toEqual([]);
}
const navigation=(page:Page)=>page.locator('.club-global-nav button').evaluateAll(els=>els.map(el=>{
  const r=el.getBoundingClientRect();return [Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)];
}));
async function home(page:Page){await page.getByRole('button',{name:'Start',exact:true}).click();await expect(page.getByRole('heading',{name:'Was möchtest du heute machen?',exact:true})).toBeVisible();}

for(const size of sizes)test('Kids Club layout '+size.width+'×'+size.height+': home, consistent navigation, compact answers and correctly shaped pieces',async({page})=>{
  await page.setViewportSize(size);
  await page.goto('/kids-club/');
  await expect(page.locator('.club-home-card')).toHaveCount(3);
  await fits(page);
  if(size.width===1363){
    const figure=(await page.locator('.club-home .club-companion-figure').boundingBox())!;
    const bubble=(await page.locator('.club-home .club-companion-bubble').boundingBox())!;
    expect(figure.width,'the companion uses the available column').toBeGreaterThan(300);
    expect(figure.height).toBeGreaterThan(300);
    expect(figure.y+figure.height,'figure and text do not overlap').toBeLessThanOrEqual(bubble.y);
    const sheep=(await page.locator('.club-home .club-sheep-picture').boundingBox())!;
    expect(sheep.width,'the sheep uses the extra space').toBeGreaterThan(300);
    expect(sheep.height).toBeGreaterThan(300);
    expect(sheep.y).toBeGreaterThanOrEqual(figure.y);
    expect(sheep.y+sheep.height).toBeLessThanOrEqual(bubble.y);
  }
  const colors=await page.locator('.club-home-card').evaluateAll(cards=>cards.map(card=>getComputedStyle(card).backgroundColor));
  expect(new Set(colors).size).toBe(3);
  const nav=await navigation(page);
  await page.getByRole('button',{name:'Bibelrätsel',exact:true}).click();
  await page.getByRole('button',{name:'Los geht’s!',exact:true}).click();
  await fits(page);
  expect(await navigation(page)).toEqual(nav);
  expect(await page.locator('.club-hint-button').evaluate(el=>getComputedStyle(el).backgroundColor)).toBe(colors[0]);
  if(size.width>size.height){
    const title=(await page.locator('.club-play>h1').boundingBox())!;
    const header=(await page.locator('.club-header').boundingBox())!;
    expect(title.y-header.y-header.height,'the question starts near the header').toBeLessThan(80);
    expect(await page.locator('.club-answer').evaluateAll(cards=>cards.every(card=>{
      const art=card.querySelector('.club-answer-art')!;return card.getBoundingClientRect().height-art.getBoundingClientRect().height<110;
    })),'answer frames stay close to the picture and label').toBe(true);
  }
  await page.getByRole('button',{name:'Hilfe',exact:true}).click();
  await expect(page.getByRole('dialog',{name:'So geht’s',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Alles klar!',exact:true}).click();
  await page.getByRole('button',{name:'Zur Auswahl',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Welche Geschichte wählst du?',exact:true})).toBeVisible();
  await home(page);
  await page.getByRole('button',{name:'Puzzle',exact:true}).click();
  for(const [label,count] of [['4 Teile Leicht',4],['6 Teile Mittel',6],['12 Teile Knifflig',12]] as const){
    await page.getByRole('button',{name:label,exact:true}).click();
    await page.getByRole('button',{name:'Alle an Bord!',exact:true}).click();
    await expect(page.locator('.puzzle-piece')).toHaveCount(count);
    await fits(page);
    expect(await navigation(page)).toEqual(nav);
    expect(await page.locator('.puzzle-tray').evaluate(el=>getComputedStyle(el).backgroundColor)).toBe(colors[1]);
    const puzzle=(await page.locator('.puzzle-board').boundingBox())!;
    const guide=(await page.locator('.puzzle-main section>.club-companion').boundingBox())!;
    expect(puzzle.y-guide.y-guide.height,'the board starts below the instructions without a large empty gap').toBeLessThan(24);
    if(size.width===1363&&count===4)expect(puzzle.width,'the wider board uses the available tablet width').toBeGreaterThan(760);
    await expect.poll(()=>page.locator('.puzzle-tray').evaluate(tray=>{
      const slot=document.querySelector('.puzzle-slot')!.getBoundingClientRect(),ratio=slot.width/slot.height;
      return [...tray.querySelectorAll('.puzzle-piece')].every(el=>{const r=el.getBoundingClientRect();return r.width>=44&&r.height>=44&&Math.abs(r.width/r.height-ratio)<.04;});
    }),'pieces keep the same proportions as their target fields').toBe(true);
    const piece=Number(await page.locator('.puzzle-piece').first().getAttribute('data-piece'));
    await page.locator('.puzzle-piece').first().click();
    await page.locator('[data-puzzle-slot="'+piece+'"]').click();
    await expect(page.locator('.puzzle-slot.is-placed')).toHaveCount(1);
    await home(page);
    await page.getByRole('button',{name:'Puzzle',exact:true}).click();
    await expect(page.locator('.puzzle-slot.is-placed')).toHaveCount(1);
    await page.getByRole('button',{name:'Zur Auswahl',exact:true}).click();
  }
  await home(page);
  await page.getByRole('button',{name:'Malwerkstatt',exact:true}).click();
  await page.getByRole('button',{name:'Alle an Bord!',exact:true}).click();
  await expect(page.locator('canvas[data-paint-ready=true]')).toBeVisible();
  expect(await page.locator('.paint-tools').evaluate(el=>getComputedStyle(el).backgroundColor)).toBe(colors[2]);
  await fits(page);
  expect(await navigation(page)).toEqual(nav);
  await page.getByRole('button',{name:'Hilfe',exact:true}).click();
  await expect(page.getByRole('dialog',{name:'So malst du',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Alles klar!',exact:true}).click();
  await page.getByRole('button',{name:'Zur Auswahl',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Welches Bild malst du aus?',exact:true})).toBeVisible();
  await home(page);
  await page.reload();
  await expect(page.locator('.club-home-card')).toHaveCount(3);
  await fits(page);
});

for(const width of [320,390])test('Kids Club home and navigation fit a '+width+'px phone',async({page})=>{
  await page.setViewportSize({width,height:844});
  await page.goto('/kids-club/');
  await expect(page.locator('.club-home-card')).toHaveCount(3);
  expect(await page.locator('.club-header button,.club-home-card').evaluateAll(els=>els.every(el=>{const r=el.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.left>=0&&r.right<=innerWidth;}))).toBe(true);
  await page.getByRole('button',{name:'Malwerkstatt',exact:true}).click();
  await page.getByRole('button',{name:'Start',exact:true}).click();
  await expect(page.locator('.club-home-card')).toHaveCount(3);
});

test('Kids Club home menu shows game choices, and puzzle pieces still drag into their fields',async({page})=>{
  await page.setViewportSize({width:1024,height:768});
  await page.goto('/kids-club/');
  await page.getByRole('button',{name:'Hilfe',exact:true}).click();
  await expect(page.getByRole('dialog',{name:'Deine drei Spiele',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Alles klar!',exact:true}).click();
  await page.getByRole('button',{name:'Menü',exact:true}).click();
  await expect(page.getByRole('button',{name:'Geschichte wählen',exact:true})).toHaveCount(0);
  await page.getByRole('dialog').getByRole('button',{name:'Puzzle',exact:true}).click();
  await page.getByRole('button',{name:'Alle an Bord!',exact:true}).click();
  const tile=page.locator('.puzzle-piece').first(),piece=await tile.getAttribute('data-piece');
  const from=(await tile.boundingBox())!,to=(await page.locator('[data-puzzle-slot="'+piece+'"]').boundingBox())!;
  await page.mouse.move(from.x+from.width/2,from.y+from.height/2);
  await page.mouse.down();
  await page.mouse.move(to.x+to.width/2,to.y+to.height/2,{steps:10});
  await page.mouse.up();
  await expect(page.locator('.puzzle-slot.is-placed')).toHaveCount(1);
  await home(page);
  await page.getByRole('button',{name:'Menü',exact:true}).click();
  await page.getByRole('button',{name:'Für ein neues Kind starten',exact:true}).click();
  await page.getByRole('button',{name:'Ja, alles zurücksetzen',exact:true}).click();
  await expect(page.locator('.club-home-card')).toHaveCount(3);
  await page.getByRole('button',{name:'Puzzle',exact:true}).click();
  await expect(page.locator('.puzzle-piece')).toHaveCount(0);
  await expect(page.locator('.puzzle-picture')).toHaveCount(6);
});
