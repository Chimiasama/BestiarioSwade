import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const portraits = JSON.parse(await readFile(new URL('../data/monsterPortraits.json', import.meta.url)));
const retired = JSON.parse(await readFile(new URL('../data/retiredMonsterPortraits.json', import.meta.url)));
const catalog = JSON.parse(await readFile(new URL('../data/bookMonsters.json', import.meta.url)));
const url = process.env.APP_URL || 'http://127.0.0.1:3000';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium' });

try {
  const page = await browser.newPage({ viewport: { width: 320, height: 640 } });
  const spiderId = 'book-swade_basico-15540';
  const spider = catalog.find(monster => monster.id === spiderId);
  await page.addInitScript(({ spider, oldImage }) => {
    localStorage.setItem('swade_monsters_database_v3', JSON.stringify({
      version: 4,
      changes: [{ ...spider, imageUrl: oldImage, history: 'Uma edição local.' }],
      favorites: [spider.id],
      removedMonsterIds: [],
      encounters: [],
    }));
  }, { spider, oldImage: '/portraits/' + retired[spiderId] });
  await page.goto(url);

  const launch = page.getByRole('button', { name: 'Galeria', exact: true });
  await launch.click();
  const dialog = page.getByRole('dialog', { name: 'Galeria de ilustrações' });
  await dialog.getByText(`1 / 47 · ${Object.keys(portraits).length} ilustrações`, { exact: true }).waitFor();
  await dialog.getByRole('button', { name: 'Próxima página' }).click();
  await dialog.getByText(/^2 \/ 47/).waitFor();

  const search = dialog.getByRole('searchbox', { name: 'Buscar ilustração' });
  await search.fill('Aranha gigante');
  await dialog.getByRole('button', { name: 'Aranha gigante Livro Básico', exact: true }).click();
  const full = dialog.getByRole('img', { name: 'Aranha gigante', exact: true });
  assert.equal(await full.getAttribute('src'), '/portraits/' + portraits[spiderId]);
  assert.equal(await full.evaluate(image => getComputedStyle(image).objectFit), 'contain');
  await full.evaluate(image => image.decode());
  await page.keyboard.press('ArrowRight');
  await dialog.getByRole('img', { name: 'Aranha gigante rainha', exact: true }).waitFor();
  await page.keyboard.press('Escape');
  await search.waitFor();
  await search.fill('boneco maldito do fofao');
  await dialog.getByRole('button', { name: /Boneco Maldito do Fofão/ }).click();
  assert.equal(await dialog.getByRole('img', { name: 'Boneco Maldito do Fofão' }).getAttribute('src'), '/portraits/' + portraits['3']);
  await page.keyboard.press('Escape');
  await search.fill('curupira');
  await dialog.getByRole('button', { name: /Curupira/ }).click();
  const curupira = dialog.getByRole('img', { name: 'Curupira' });
  assert.equal(await curupira.getAttribute('src'), '/portraits/' + portraits['fol-br-5']);
  await curupira.evaluate(image => image.decode());
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);

  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(await launch.evaluate(button => button === document.activeElement), true);
  console.log('PASS: complete gallery, paging, search, keyboard navigation, new artwork and upgrade of an older stock portrait.');
} finally {
  await browser.close();
}
