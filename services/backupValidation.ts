import type { Monster, SavedEncounter } from '../types';

export const MAX_BACKUP_BYTES = 32 * 1024 * 1024;

const record = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const string = (value: unknown, max = 100_000): value is string =>
  typeof value === 'string' && value.length <= max;

const identifier = (value: unknown): value is string => string(value, 250) && Boolean(value.trim());

function list<T>(value: unknown, check: (item: unknown) => item is T, max: number): value is T[] {
  return Array.isArray(value) && value.length <= max && value.every(item => check(item));
}

const number = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const optional = (value: unknown, check: (item: unknown) => boolean) => value === undefined || check(value);

function image(value: unknown): boolean {
  return string(value, 8 * 1024 * 1024) && (
    value === '' || /^https?:\/\//i.test(value) || /^\/(?![\/\\])/.test(value) ||
    /^data:image\/[\w.+-]+;base64,[A-Za-z0-9+/=]+$/i.test(value)
  );
}

function monster(value: unknown): value is Monster {
  if (!record(value) || !identifier(value.id) || !string(value.name, 1000) || !value.name.trim()) return false;
  const attributes = value.attributes;
  const reference = value.sourceReference;
  return ['race', 'archetype', 'movement', 'toughness', 'history', 'sourcebook'].every(key => string(value[key])) &&
    ['templateId', 'rank', 'powers', 'weapons', 'equipment', 'sourceText', 'abilityVariants'].every(key => optional(value[key], string)) &&
    ['advantages', 'complications', 'sourceWarnings'].every(key => optional(value[key], v => list(v, string, 2000))) &&
    ['isWildCard', 'referenceOnly'].every(key => optional(value[key], v => typeof v === 'boolean')) &&
    image(value.imageUrl) && (number(value.parry) || string(value.parry)) && optional(value.size, number) &&
    record(attributes) && ['agility', 'cunning', 'spirit', 'strength', 'vigor'].every(key => string(attributes[key], 100)) &&
    list(value.skills, string, 2000) &&
    Array.isArray(value.abilities) && value.abilities.length <= 2000 &&
    value.abilities.every(item => record(item) && string(item.name) && string(item.description)) &&
    (reference === undefined || (record(reference) && string(reference.file) && number(reference.line) &&
      Array.isArray(reference.ranges) && reference.ranges.length <= 2000 &&
      reference.ranges.every(range => list(range, number, 2) && range.length === 2)));
}

export function savedEncounters(value: unknown): value is SavedEncounter[] {
  return Array.isArray(value) && value.length <= 5000 && value.every(entry =>
    record(entry) && identifier(entry.id) && string(entry.name, 1000) && string(entry.date, 100) &&
    optional(entry.notes, string) && Array.isArray(entry.monsters) && entry.monsters.length <= 200 &&
    entry.monsters.every(item => record(item) && identifier(item.monsterId) &&
      number(item.count) && Number.isInteger(item.count) && item.count > 0 && item.count <= 1000 && string(item.role, 250))
  );
}

export function parseBackup(json: string) {
  if (json.length > MAX_BACKUP_BYTES) throw new Error('O arquivo de backup é grande demais.');

  const parsed: unknown = JSON.parse(json);
  const backup = Array.isArray(parsed) ? { monsters: parsed } : parsed;
  if (!record(backup) || !Array.isArray(backup.monsters) || backup.monsters.length > 20_000) {
    throw new Error('O arquivo não contém uma lista válida de criaturas.');
  }

  const monsters: Monster[] = backup.monsters.map((entry, index) => {
    // Backups antigos e listas avulsas podiam omitir o ID.
    const withId = record(entry) && entry.id == null ? { ...entry, id: `imported-${crypto.getRandomValues(new Uint32Array(4)).join("-")}` } : entry;
    if (!monster(withId)) throw new Error(`Ficha inválida na posição ${index + 1}.`);
    return withId;
  });
  if (new Set(monsters.map(monster => monster.id)).size !== monsters.length) {
    throw new Error('O backup contém fichas com IDs duplicados.');
  }

  const { favorites, encounters, removedMonsterIds } = backup;
  if (favorites !== undefined && !list(favorites, identifier, 20_000)) throw new Error('Favoritos inválidos.');
  if (encounters !== undefined && !savedEncounters(encounters)) throw new Error('Encontros salvos inválidos.');
  if (removedMonsterIds !== undefined && !list(removedMonsterIds, identifier, 20_000)) {
    throw new Error('Lista de fichas excluídas inválida.');
  }
  if (!monsters.length && favorites === undefined && encounters === undefined && removedMonsterIds === undefined) {
    throw new Error('O arquivo não contém dados para restaurar.');
  }
  return {
    monsters,
    favorites: favorites as string[] | undefined,
    encounters: encounters as SavedEncounter[] | undefined,
    removedMonsterIds: removedMonsterIds as string[] | undefined,
  };
}
