import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';

let cachePromise;
let tempDir;

async function loadModules() {
  if (!cachePromise) {
    tempDir = mkdtempSync(join(tmpdir(), 'swade-themes-test-'));
    cachePromise = (async () => {
      const themeFile = join(tempDir, 'themeService.mjs');
      const pdfFile = join(tempDir, 'pdfService.mjs');
      const skinsFile = join(tempDir, 'themeSkins.mjs');
      await Promise.all([
        build({ entryPoints: ['services/themeService.ts'], bundle: true, platform: 'node', format: 'esm', outfile: themeFile }),
        build({ entryPoints: ['services/pdfService.ts'], bundle: true, platform: 'node', format: 'esm', outfile: pdfFile }),
        build({ entryPoints: ['services/themeSkins.ts'], bundle: true, platform: 'node', format: 'esm', outfile: skinsFile }),
      ]);
      const [themeMod, pdfMod, skinsMod] = await Promise.all([
        import(pathToFileURL(themeFile).href),
        import(pathToFileURL(pdfFile).href),
        import(pathToFileURL(skinsFile).href),
      ]);
      return { themeMod, pdfMod, skinsMod };
    })();
  }
  return cachePromise;
}

test.after(() => {
  if (tempDir) rmSync(tempDir, { recursive: true, force: true });
});

const HEX_RE = /^#[0-9a-f]{6}$/i;

test('catálogo possui 20 temas únicos distribuídos nos 5 grupos', async () => {
  const { themeMod } = await loadModules();
  const { THEME_PALETTES, THEME_GROUPS, THEME_PALETTE_IDS, isValidThemePalette } = themeMod;

  assert.equal(THEME_PALETTES.length, 20);
  assert.equal(THEME_GROUPS.length, 5);
  assert.equal(THEME_PALETTE_IDS.size, 20);

  for (const meta of THEME_PALETTES) {
    assert.ok(isValidThemePalette(meta.id), `id inválido: ${meta.id}`);
    assert.ok(THEME_GROUPS.includes(meta.group), `grupo inválido: ${meta.group}`);
    assert.match(meta.swatch, HEX_RE, `swatch inválido em ${meta.id}`);
    assert.match(meta.swatchSecondary, HEX_RE, `swatchSecondary inválido em ${meta.id}`);
    for (const mode of ['light', 'dark']) {
      const tokens = meta[mode];
      assert.match(tokens.bgApp, HEX_RE, `${meta.id}.${mode}.bgApp`);
      assert.match(tokens.bgSurface, HEX_RE, `${meta.id}.${mode}.bgSurface`);
      assert.match(tokens.bgCard, HEX_RE, `${meta.id}.${mode}.bgCard`);
      assert.match(tokens.textPrimary, HEX_RE, `${meta.id}.${mode}.textPrimary`);
      assert.match(tokens.accentHighlight, HEX_RE, `${meta.id}.${mode}.accentHighlight`);
    }
    assert.notEqual(meta.light.bgApp.toLowerCase(), meta.dark.bgApp.toLowerCase(), `${meta.id} precisa de fundos distintos claro/escuro`);
  }
});

test('migração do localStorage preserva preferência e separa os 2 eixos', async () => {
  const { themeMod } = await loadModules();
  const { migrateThemeSettings, LEGACY_THEME_MAP } = themeMod;

  for (const legacyId of Object.keys(LEGACY_THEME_MAP)) {
    const migrated = migrateThemeSettings({
      followSystem: false,
      mode: 'noturno',
      theme: legacyId,
      fontFamily: 'tatico',
      fontSize: 'large',
    }, 'diurno');
    assert.equal(migrated.palette, LEGACY_THEME_MAP[legacyId].palette);
    assert.equal(migrated.theme, migrated.palette);
    assert.equal(migrated.mode, 'noturno');
    assert.equal(migrated.fontFamily, 'tatico');
    assert.equal(migrated.fontSize, 'large');
  }

  // Modo claro/escuro do sistema não deve trocar a paleta escolhida
  const systemDark = migrateThemeSettings({ followSystem: true, palette: 'scifi', mode: 'diurno' }, 'noturno');
  assert.equal(systemDark.palette, 'scifi');
  assert.equal(systemDark.mode, 'noturno');
});

test('pdfSafe preserva acentuação PT-BR e sanitiza símbolos fora do WinAnsi', async () => {
  const { pdfMod } = await loadModules();
  const { pdfSafe } = pdfMod;

  const ptbr = 'Ágil, Astúcia, Espírito, Força, Vigor — ação, corações, caça, bênção!';
  const out = pdfSafe(ptbr);
  assert.ok(out.includes('Astúcia'));
  assert.ok(out.includes('Espírito'));
  assert.ok(out.includes('Força'));
  assert.ok(out.includes('corações'));
  assert.ok(!out.includes('—'));

  assert.equal(pdfSafe('A→B − 2 × 3 ≥ 4 ≤ 5 ≠ 6 ◆ “oi”…'), 'A->B - 2 x 3 >= 4 <= 5 != 6 * "oi"...');
});

test('resolvePdfColors cobre temas legados e todas as 20 paletas em claro e escuro', async () => {
  const { themeMod, pdfMod } = await loadModules();
  const { THEME_PALETTES } = themeMod;
  const { resolvePdfColors } = pdfMod;

  assert.deepEqual(resolvePdfColors('parchment').background, [248, 236, 212]);
  assert.deepEqual(resolvePdfColors('grimorio').background, [28, 22, 19]);

  for (const meta of THEME_PALETTES) {
    const light = resolvePdfColors(meta.id, true);
    const dark = resolvePdfColors(meta.id, false);
    assert.equal(light.background.length, 3);
    assert.equal(dark.background.length, 3);
    assert.notDeepEqual(light.background, dark.background, `PDF ${meta.id} precisa diferenciar papel claro e escuro`);
  }
});

test('THEME_SKINS está pronto e hasIllustratedSkin retorna booleano seguro', async () => {
  const { skinsMod } = await loadModules();
  assert.equal(typeof skinsMod.THEME_SKINS, 'object');
  assert.equal(skinsMod.hasIllustratedSkin('pulp'), false);
  assert.equal(skinsMod.getThemeSkin('limpo'), undefined);
});
