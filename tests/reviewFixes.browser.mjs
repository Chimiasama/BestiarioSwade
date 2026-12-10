import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  headless: true,
});
const url = process.env.APP_URL || 'http://127.0.0.1:4173';
const renamed = 'Árvore Animada Revisão';
const encounter = 'Sessão de revisão';
const origin = new URL(url).origin;

try {
  const context = await browser.newContext({ viewport: { width: 320, height: 568 }, acceptDownloads: true });
  await context.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  await context.addInitScript(() => {
    const openImages = new Set();
    const create = URL.createObjectURL.bind(URL);
    const revoke = URL.revokeObjectURL.bind(URL);
    URL.createObjectURL = (blob) => {
      const address = create(blob);
      if (blob.type.startsWith('image/')) openImages.add(address);
      return address;
    };
    URL.revokeObjectURL = (address) => {
      openImages.delete(address);
      revoke(address);
    };
    window.previewImageCount = () => openImages.size;
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10_000);
  const home = async (p = page) => {
    await p.goto(url);
    await p.getByRole('searchbox', { name: 'Buscar em todos os livros' }).waitFor();
  };
  const button = (name, p = page) => p.getByRole('button', { name, exact: true });
  const more = async (name, p = page) => {
    await p.locator('.catalog-more summary').click();
    await button(name, p).click();
  };
  const search = async (name, p = page) => {
    await p.getByRole('searchbox', { name: 'Buscar em todos os livros' }).fill(name);
    await button('Buscar criaturas', p).click();
    await p.getByRole('heading', { name, exact: true }).click();
  };
  const download = async (action) => {
    const pending = Promise.all([page.waitForEvent('download'), action()]);
    const [file] = await pending;
    return readFile(await file.path());
  };

  await home();
  assert.equal(await page.evaluate(() => localStorage.getItem('swade_monsters_database_v3')), null);
  await button('Criar').click();
  const input = page.locator('#monster-editor-form input[type=file]');
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9ZbcAAAAAASUVORK5CYII=', 'base64');
  for (let i = 0; i < 3; i++) {
    await input.setInputFiles({ name: `retrato-${i}.png`, mimeType: 'image/png', buffer: png });
    await page.waitForFunction(() => window.previewImageCount() === 1);
  }
  await button('Cancelar').click();
  await button('Descartar alterações').click();
  await page.waitForFunction(() => window.previewImageCount() === 0);
  await search('Árvore Animada');
  await button('Editar').click();
  await page.getByLabel('Nome do monstro').fill(renamed);
  await button('Salvar alterações').click();
  await page.getByRole('heading', { name: renamed, exact: true }).waitFor();
  await home();

  await button('Encontros').click();
  const dialog = page.getByRole('dialog', { name: 'Construtor de encontros' });
  const creatures = dialog.locator('img');
  const getNames = () => creatures.evaluateAll(images => images.map(image => image.alt));
  await dialog.getByLabel('Estágio do grupo').selectOption('Novato');
  const novice = await getNames();
  await dialog.getByLabel('Estágio do grupo').selectOption('Lendário');
  assert.notDeepEqual(await getNames(), novice);
  const saveBox = await button('Salvar Encontro').boundingBox();
  const dialogBox = await dialog.locator(':scope > div').boundingBox();
  assert.ok(saveBox.x + saveBox.width <= dialogBox.x + dialogBox.width);
  await page.getByLabel('Nome do encontro').fill(encounter);
  await button('Salvar Encontro').click();
  await button('Salvos (1)').click();
  await dialog.getByText(encounter, { exact: true }).waitFor();
  await page.keyboard.press('Escape');

  const backup = await download(() => more('Exportar backup JSON'));
  const catalog = JSON.parse(backup);
  const edited = catalog.monsters.find(monster => monster.name === renamed);
  assert.ok(edited?.sourceReference, 'editing must retain the official source metadata');
  assert.equal(catalog.encounters[0].name, encounter);
  const restored = await browser.newContext();
  const target = await restored.newPage();
  await home(target);
  await more('Backup e dados locais', target);
  const importBackup = (buffer) => target.getByRole('dialog', { name: 'Backup e armazenamento local' })
    .locator('input[type=file]').setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer });
  await importBackup(backup);
  await target.getByText(/Backup importado:/).waitFor();
  const storedBeforeInvalid = await target.evaluate(() => localStorage.getItem('swade_monsters_database_v3'));
  await importBackup(Buffer.from(JSON.stringify({ monsters: [{ ...edited, skills: 'd8' }] })));
  await target.getByText('Ficha inválida na posição 1.').waitFor();
  assert.equal(await target.evaluate(() => localStorage.getItem('swade_monsters_database_v3')), storedBeforeInvalid);
  await target.keyboard.press('Escape');
  await home(target);
  await button('Encontros', target).click();
  await button('Salvos (1)', target).click();
  await target.getByText(encounter, { exact: true }).waitFor();
  await home(target);
  await search(renamed, target);

  const legacy = await browser.newContext();
  await legacy.addInitScript(({ edited, encounters }) => {
    if (localStorage.getItem('swade_monsters_database_v3')) return;
    localStorage.setItem('swade_monsters_database_v3', JSON.stringify([edited]));
    localStorage.setItem('favoriteMonsters', JSON.stringify([edited.id]));
    localStorage.setItem('swade_saved_campaign_encounters', JSON.stringify(encounters));
  }, { edited, encounters: catalog.encounters });
  const prior = await legacy.newPage();
  await home(prior);
  assert.deepEqual(await prior.evaluate(() => {
    const catalog = JSON.parse(localStorage.getItem('swade_monsters_database_v3'));
    return [catalog.version, catalog.changes[0].name, catalog.encounters[0].name, catalog.favorites[0]];
  }), [4, renamed, encounter, edited.id]);

  await home();
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  await context.setOffline(true);
  await home();
  await more('Estatísticas');
  await page.getByRole('dialog', { name: 'Estatísticas das criaturas' }).waitFor();
  await page.keyboard.press('Escape');
  await search(renamed);
  await button('PDF').click();
  const complete = await download(() => button('Baixar PDF Estilizado').click());
  assert.match(complete.subarray(0, 8).toString(), /^%PDF-/);
  assert.ok(complete.length < 200_000, `single text-only sheet: ${complete.length} bytes`);
  await page.getByRole('button', { name: /Carta de Mesa/ }).first().click();
  const card = await download(() => button('Baixar PDF Estilizado').click());
  assert.match(card.subarray(0, 8).toString(), /^%PDF-/);

  await home();
  await page.getByRole('searchbox', { name: 'Buscar em todos os livros' }).fill(renamed);
  await button('Buscar criaturas').click();
  await more('Imprimir PDF');
  const list = await download(() => page.getByRole('button', { name: /Lista Rápida do Mestre/ }).click());
  assert.match(list.subarray(0, 8).toString(), /^%PDF-/);

  console.log(`PASS: backup, migration, atomic rejection, image cleanup, rank, mobile layout, and offline PDFs (${complete.length}/${card.length}/${list.length} bytes).`);
} finally {
  await browser.close();
}
