import { sourcebookLabel } from './scenarioService';
import type { Monster, MonsterTemplate, SavedEncounter } from '../types';
import { monsters, withCurrentStockPortrait } from './monsterData';
import { parseBackup, savedEncounters } from './backupValidation';

// Reuse the existing key so migration can replace a large v3 array atomically.
const DB_STORAGE_KEY = 'swade_monsters_database_v3';
const V2_KEY = 'swade_monsters_database_v2';
const LEGACY_CUSTOM_KEY = 'customMonsters';
const FAVORITES_KEY = 'favoriteMonsters';
const ENCOUNTERS_KEY = 'swade_saved_campaign_encounters';

const baseline = new Map(monsters.map(monster => {
  const sourcebook = sourcebookLabel(monster.sourcebook);
  return [monster.id, sourcebook === monster.sourcebook ? monster : { ...monster, sourcebook }];
}));

interface LocalCatalog {
  version: 4;
  changes: Monster[];
  removedMonsterIds: string[];
  favorites: string[];
  encounters: SavedEncounter[];
  lastUpdated?: string;
}

function parseStored<T>(key: string): T | undefined {
  try {
    const json = localStorage.getItem(key);
    return json ? JSON.parse(json) : undefined;
  } catch {
    return undefined;
  }
}

function catalogChanges(entries: Monster[]): Pick<LocalCatalog, 'changes' | 'removedMonsterIds'> {
  const ids = new Set(entries.map(entry => entry.id));
  return {
    changes: entries.filter(entry => {
      const original = baseline.get(entry.id);
      return entry !== original && (!original || JSON.stringify(entry) !== JSON.stringify(original));
    }),
    removedMonsterIds: [...baseline.keys()].filter(id => !ids.has(id)),
  };
}

function writeCatalog(catalog: LocalCatalog): void {
  localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(catalog));
}

function readCatalog(): LocalCatalog {
  const stored = parseStored<LocalCatalog | Monster[]>(DB_STORAGE_KEY);
  if (stored && !Array.isArray(stored) && stored.version === 4) return stored;

  const v3 = Array.isArray(stored) ? stored : undefined;
  const v2 = parseStored<Monster[]>(V2_KEY);
  const custom = parseStored<Monster[]>(LEGACY_CUSTOM_KEY);
  const favorites = parseStored<unknown>(FAVORITES_KEY);
  const encounters = parseStored<unknown>(ENCOUNTERS_KEY);
  if (!v3 && !v2 && !custom && !favorites && !encounters) {
    return { version: 4, changes: [], removedMonsterIds: [], favorites: [], encounters: [] };
  }

  const previous = new Map(baseline);
  const entries = Array.isArray(v3) && v3.length ? v3 : [
    ...(Array.isArray(v2) ? v2.filter(monster => monster?.id && !baseline.has(monster.id)) : []),
    ...(Array.isArray(custom) ? custom : []),
  ];
  for (const monster of entries) {
    if (monster?.id) {
      previous.set(monster.id, withCurrentStockPortrait({
        ...monster,
        sourcebook: sourcebookLabel(typeof monster.sourcebook === 'string' ? monster.sourcebook : undefined),
      }));
    }
  }
  const migrated: LocalCatalog = {
    version: 4,
    ...catalogChanges([...previous.values()]),
    favorites: Array.isArray(favorites) ? favorites.filter(id => typeof id === 'string') : [],
    encounters: savedEncounters(encounters) ? encounters : [],
    lastUpdated: parseStored<{ lastUpdated: string }>('swade_monsters_db_metadata')?.lastUpdated,
  };
  try {
    writeCatalog(migrated);
    for (const key of [V2_KEY, LEGACY_CUSTOM_KEY, FAVORITES_KEY, ENCOUNTERS_KEY, 'swade_monsters_db_metadata']) {
      localStorage.removeItem(key);
    }
  } catch {
    // Keep the legacy data readable if storage is unavailable or full.
  }
  return migrated;
}

function materialize(catalog: LocalCatalog): Monster[] {
  const entries = new Map(baseline);
  for (const id of catalog.removedMonsterIds) entries.delete(id);
  for (const monster of catalog.changes) entries.set(monster.id, withCurrentStockPortrait(monster));
  return [...entries.values()];
}

function commitMonsters(entries: Monster[], catalog: LocalCatalog): Monster[] {
  writeCatalog({ ...catalog, ...catalogChanges(entries), lastUpdated: new Date().toISOString() });
  window.dispatchEvent(new Event('swade_monsters_updated'));
  return entries;
}

export const getAllLocalMonsters = (): Monster[] => materialize(readCatalog());

const isCustom = (monster: Monster) => !baseline.has(monster.id);

export function deleteMonsterFromStorage(monsterId: string): Monster[] {
  const catalog = readCatalog();
  return commitMonsters(materialize(catalog).filter(monster => monster.id !== monsterId), {
    ...catalog,
    favorites: catalog.favorites.filter(id => id !== monsterId),
  });
}

export function duplicateMonster(monsterId: string): Monster | null {
  const catalog = readCatalog();
  const current = materialize(catalog);
  const original = current.find(monster => monster.id === monsterId);
  if (!original) return null;

  const clone = {
    ...original,
    id: `custom-${crypto.getRandomValues(new Uint32Array(4)).join("-")}`,
    name: `${original.name} (Cópia)`,
    sourcebook: 'Criações Próprias',
  };
  commitMonsters([...current, clone], catalog);
  return clone;
}

export function resetDatabaseToDefaults(keepCustomCreations = true): Monster[] {
  const catalog = readCatalog();
  const entries = [...baseline.values(), ...(keepCustomCreations ? catalog.changes.filter(isCustom) : [])];
  const ids = new Set(entries.map(monster => monster.id));
  return commitMonsters(entries, { ...catalog, favorites: catalog.favorites.filter(id => ids.has(id)) });
}

export function getStorageMetrics() {
  const catalog = readCatalog();
  const all = materialize(catalog);
  const customCount = all.filter(isCustom).length;
  const approximateBytes = JSON.stringify(catalog).length * 2;
  const formattedSize = approximateBytes >= 1024
    ? `${(approximateBytes / 1024).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} KB`
    : `${approximateBytes} B`;
  return {
    totalCount: all.length,
    customCount,
    predefinedCount: all.length - customCount,
    favoritesCount: catalog.favorites.length,
    approximateBytes,
    formattedSize,
    lastUpdated: catalog.lastUpdated ? new Date(catalog.lastUpdated).toLocaleString('pt-BR') : '—',
  };
}

export function exportFullDatabaseAsJson(): string {
  const catalog = readCatalog();
  const monsters = materialize(catalog);
  return JSON.stringify({
    source: 'Grimório Bestiário Savage Worlds',
    version: '3.0',
    exportDate: new Date().toISOString(),
    totalMonsters: monsters.length,
    favorites: catalog.favorites,
    encounters: catalog.encounters,
    removedMonsterIds: catalog.removedMonsterIds,
    monsters,
  }, null, 2);
}

export function importFullDatabaseFromJson(json: string) {
  try {
    const backup = parseBackup(json);
    const catalog = readCatalog();
    const monsters = new Map(materialize(catalog).map(monster => [monster.id, monster]));
    const encounters = new Map(catalog.encounters.map(encounter => [encounter.id, encounter]));
    for (const id of backup.removedMonsterIds ?? []) monsters.delete(id);
    for (const monster of backup.monsters) {
      monsters.set(monster.id, withCurrentStockPortrait({ ...monster, sourcebook: sourcebookLabel(monster.sourcebook) }));
    }
    for (const encounter of backup.encounters ?? []) encounters.set(encounter.id, encounter);

    const entries = commitMonsters([...monsters.values()], {
      ...catalog,
      favorites: [...new Set([...catalog.favorites, ...(backup.favorites ?? [])])].filter(id => monsters.has(id)),
      encounters: [...encounters.values()],
    });
    return {
      success: true as const,
      monsters: entries,
      message: `Backup importado: ${backup.monsters.length} fichas e ${backup.encounters?.length ?? 0} encontros.`,
    };
  } catch (error) {
    const message = error instanceof DOMException && error.name === 'QuotaExceededError'
      ? 'Não há espaço suficiente para importar o backup.'
      : error instanceof Error ? error.message : 'O arquivo não pôde ser importado.';
    return { success: false as const, message };
  }
}

export const getFavoriteMonsterIds = (): string[] => readCatalog().favorites;

export function toggleFavoriteMonster(monsterId: string): string[] {
  const catalog = readCatalog();
  const favorites = catalog.favorites.includes(monsterId)
    ? catalog.favorites.filter(id => id !== monsterId)
    : [...catalog.favorites, monsterId];
  writeCatalog({ ...catalog, favorites });
  return favorites;
}

export function addFavoriteMonsters(ids: string[]): string[] {
  const catalog = readCatalog();
  const available = new Set(materialize(catalog).map(monster => monster.id));
  const favorites = [...new Set([...catalog.favorites, ...ids.filter(id => available.has(id))])];
  writeCatalog({ ...catalog, favorites });
  return favorites;
}

export const getSavedEncounters = (): SavedEncounter[] => readCatalog().encounters;

export function saveEncounterChanges(update: (encounters: SavedEncounter[]) => SavedEncounter[]): SavedEncounter[] {
  const catalog = readCatalog();
  const encounters = update(catalog.encounters);
  writeCatalog({ ...catalog, encounters });
  return encounters;
}

function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export async function addCustomMonster(template: MonsterTemplate, imageFile?: File): Promise<void> {
  const imageUrl = imageFile ? await toBase64(imageFile) : template.imageUrl || '/book-creature.svg';
  const catalog = readCatalog();
  const entries = new Map(materialize(catalog).map(monster => [monster.id, monster]));
  const id = template.id || `custom-${crypto.getRandomValues(new Uint32Array(4)).join("-")}`;
  const split = (value: string) => value.split(',').map(item => item.trim()).filter(Boolean);
  entries.set(id, {
    ...entries.get(id),
    ...template,
    id,
    imageUrl,
    skills: split(template.skills),
    advantages: split(template.advantages),
    complications: split(template.complications),
    sourcebook: template.sourcebook || 'Criações Próprias',
  });
  commitMonsters([...entries.values()], catalog);
}
