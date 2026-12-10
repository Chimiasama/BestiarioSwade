import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useBackNavigation } from '../hooks/useBackNavigation';
import { useDialogAccessibility } from '../hooks/useDialogAccessibility';
import { normalizeSearch } from '../services/catalogSearch';
import type { Monster } from '../types';

const PAGE_SIZE = 24;
const byName = new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true });

export function PortraitGallery({ monsters, onClose }: { monsters: Monster[]; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const dialogRef = useDialogAccessibility(true);
  const gridRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<string | null>(null);
  const backButton = useRef<HTMLButtonElement>(null);

  const portraits = useMemo(() => monsters
    .filter(monster => monster.imageUrl && monster.imageUrl !== '/book-creature.svg')
    .map(monster => ({ monster, searchText: normalizeSearch(`${monster.name} ${monster.sourcebook}`) }))
    .sort((a, b) => byName.compare(a.monster.name, b.monster.name)), [monsters]);
  const results = useMemo(() => {
    const terms = normalizeSearch(query).trim().split(/\s+/).filter(Boolean);
    return portraits.filter(({ searchText }) => terms.every(term => searchText.includes(term)));
  }, [portraits, query]);
  const lastPage = Math.max(0, Math.ceil(results.length / PAGE_SIZE) - 1);
  const currentPage = Math.min(page, lastPage);
  const active = results.findIndex(({ monster }) => monster.id === selectedId);
  const selected = results[active]?.monster;
  const isViewing = Boolean(selected);

  useLayoutEffect(() => {
    if (isViewing) backButton.current?.focus();
    else if (returnFocus.current) {
      gridRef.current?.querySelector<HTMLButtonElement>(
        `button[data-portrait-id="${CSS.escape(returnFocus.current)}"]`,
      )?.focus();
    }
  }, [isViewing]);

  const changePage = (next: number) => {
    setPage(next);
    gridRef.current?.scrollTo(0, 0);
  };
  const select = (index: number) => {
    const entry = results[index];
    if (!entry) return;
    returnFocus.current = entry.monster.id;
    setPage(Math.floor(index / PAGE_SIZE));
    setSelectedId(entry.monster.id);
  };
  useBackNavigation(true, () => isViewing ? setSelectedId(null) : onClose(), 130);

  return (
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="portrait-gallery-title"
      className="fixed inset-0 z-[125] grid place-items-center bg-black/85 p-2 sm:p-5"
      onKeyDown={event => {
        if (!selected || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
        event.preventDefault();
        select(active + (event.key === 'ArrowLeft' ? -1 : 1));
      }}>
      <section className="flex max-h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-stone-700 bg-stone-950 text-stone-200">
        <header className="flex shrink-0 items-center justify-between gap-2 border-b border-stone-800 px-3 py-2 sm:px-5">
          {selected && (
            <button ref={backButton} type="button" onClick={() => setSelectedId(null)}
              className="grid size-11 shrink-0 place-items-center rounded-lg border border-stone-700" aria-label="Voltar às miniaturas">
              <ArrowLeft className="size-4" />
            </button>
          )}
          <h2 id="portrait-gallery-title" className="flex-1 font-cinzel text-base font-bold text-amber-200">Galeria de ilustrações</h2>
          <button type="button" onClick={onClose} aria-label="Fechar galeria"
            className="grid size-11 shrink-0 place-items-center rounded-lg border border-stone-700">
            <X className="size-4" />
          </button>
        </header>

        {selected ? (
          <figure className="min-h-0 overflow-y-auto px-3 py-3 sm:px-6">
            <img key={selected.id} src={selected.imageUrl} alt={selected.name} referrerPolicy="no-referrer"
              className="mx-auto block max-h-[65dvh] w-full max-w-[34rem] object-contain" />
            <figcaption className="mt-2 break-words text-center">
              <span className="block font-cinzel font-semibold text-amber-200">{selected.name}</span>
              <span className="text-xs text-stone-400">{selected.sourcebook}</span>
            </figcaption>
          </figure>
        ) : (
          <>
            <div className="shrink-0 px-3 pt-3 sm:px-5">
              <input type="search" value={query} aria-label="Buscar ilustração" placeholder="Buscar criatura ou cenário"
                onChange={event => { setQuery(event.target.value); changePage(0); }}
                className="min-h-11 w-full rounded-lg border border-stone-700 bg-stone-900 px-3 text-sm" />
            </div>
            <div ref={gridRef} className="min-h-0 overflow-y-auto p-3 sm:px-5">
              {results.length ? (
                <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                  {results.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE).map(({ monster }, index) => (
                    <li key={monster.id} className="min-w-0">
                      <button type="button"
                        data-portrait-id={monster.id}
                        onClick={() => select(currentPage * PAGE_SIZE + index)}
                        className="h-full w-full overflow-hidden rounded-lg border border-stone-800 bg-stone-900 text-left hover:border-amber-600 focus-visible:outline-2 focus-visible:outline-amber-400">
                        <img src={monster.imageUrl} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer"
                          className="aspect-square w-full object-contain" />
                        <span className="block p-2">
                          <span className="block break-words text-sm font-medium">{monster.name}</span>
                          <span className="block truncate text-xs text-stone-400">{monster.sourcebook}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : <p className="p-3 text-sm text-stone-400">Nenhuma ilustração encontrada.</p>}
            </div>
          </>
        )}

        <footer className="flex shrink-0 items-center justify-between gap-2 border-t border-stone-800 px-3 py-2 sm:px-5">
          <button type="button" aria-label={selected ? 'Ilustração anterior' : 'Página anterior'}
            disabled={selected ? active === 0 : currentPage === 0}
            onClick={() => selected ? select(active - 1) : changePage(currentPage - 1)}
            className="grid size-11 shrink-0 place-items-center rounded-lg border border-stone-700 disabled:opacity-35">
            <ArrowLeft className="size-4" />
          </button>
          <span role="status" className="text-center text-xs text-stone-300">
            {selected ? `${active + 1} de ${results.length}`
              : results.length ? `${currentPage + 1} / ${lastPage + 1} · ${results.length} ilustrações` : '0 ilustrações'}
          </span>
          <button type="button" aria-label={selected ? 'Próxima ilustração' : 'Próxima página'}
            disabled={selected ? active >= results.length - 1 : currentPage >= lastPage}
            onClick={() => selected ? select(active + 1) : changePage(currentPage + 1)}
            className="grid size-11 shrink-0 place-items-center rounded-lg border border-stone-700 disabled:opacity-35">
            <ArrowRight className="size-4" />
          </button>
        </footer>
      </section>
    </div>
  );
}
