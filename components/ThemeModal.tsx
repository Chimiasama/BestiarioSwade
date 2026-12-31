import React from 'react';
import { Palette, X, Type, Check, Sparkles, Moon, Sun, Eye, Layers } from 'lucide-react';
import { useDialogAccessibility } from '../hooks/useDialogAccessibility';
import { useBackNavigation } from '../hooks/useBackNavigation';
import {
  type ThemeMode,
  type ThemePalette,
  type ThemeSettings,
  THEME_GROUPS,
  THEME_PALETTES,
  THEME_PALETTE_MAP,
  FONT_OPTIONS,
  FONT_SIZE_OPTIONS,
  getSystemThemeMode,
} from '../services/themeService';
import { hasIllustratedSkin } from '../services/themeSkins';

interface ThemeModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ThemeSettings;
  onUpdateSettings: (newSettings: ThemeSettings) => void;
}

export const ThemeModal: React.FC<ThemeModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}) => {
  const dialogRef = useDialogAccessibility(isOpen);
  useBackNavigation(isOpen, onClose);

  if (!isOpen) return null;

  const currentMode: ThemeMode = settings.mode;
  const activePaletteMeta = THEME_PALETTE_MAP[settings.palette] ?? THEME_PALETTE_MAP.pulp;

  const handleModeChange = (newMode: ThemeMode) => {
    if (newMode === currentMode && settings.followSystem === false) return;
    onUpdateSettings({
      ...settings,
      followSystem: false,
      mode: newMode,
    });
  };

  const handleSelectPalette = (paletteId: ThemePalette) => {
    onUpdateSettings({
      ...settings,
      palette: paletteId,
      theme: paletteId,
      nightTheme: paletteId,
      dayTheme: paletteId,
    });
  };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Aparência do Grimório"
      tabIndex={-1}
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 backdrop-blur-sm animate-fadeIn"
      style={{ backgroundColor: 'var(--modal-backdrop)' }}
      onClick={onClose}
    >
      <div
        className="rounded-2xl max-w-2xl w-full p-4 sm:p-6 shadow-2xl relative overflow-hidden flex flex-col max-h-[90dvh] border"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-accent)',
          color: 'var(--text-primary)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="absolute top-0 right-0 w-72 h-72 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20 opacity-60"
          style={{ backgroundColor: 'var(--swade-glow)' }}
        />

        {/* Cabeçalho */}
        <div
          className="relative flex items-center justify-between pb-4 border-b shrink-0"
          style={{ borderColor: 'var(--border-base)' }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="p-2 rounded-xl border"
              style={{
                backgroundColor: 'var(--badge-bg)',
                borderColor: 'var(--border-accent)',
                color: 'var(--accent-highlight)',
              }}
            >
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-cinzel text-lg font-bold" style={{ color: 'var(--accent-title)' }}>
                Aparência do Grimório
              </h2>
              <p className="text-xs font-crimson" style={{ color: 'var(--text-muted)' }}>
                Dois eixos independentes: Iluminação × 20 Temas de Savage Worlds
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Fechar janela"
            onClick={onClose}
            className="min-h-11 min-w-11 flex items-center justify-center rounded-lg border transition-colors"
            style={{
              borderColor: 'var(--border-base)',
              color: 'var(--text-secondary)',
              backgroundColor: 'var(--bg-card)',
            }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Corpo */}
        <div className="relative space-y-6 py-4 overflow-y-auto pr-1 custom-scrollbar">
          {/* Eixo 1: Iluminação */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span
                className="font-cinzel text-xs font-bold flex items-center gap-1.5 uppercase tracking-wider"
                style={{ color: 'var(--accent-title)' }}
              >
                <Eye className="w-3.5 h-3.5" style={{ color: 'var(--accent-highlight)' }} />
                1. Iluminação (independente do tema)
              </span>
              <span className="text-[11px] font-crimson italic" style={{ color: 'var(--text-muted)' }}>
                {currentMode === 'diurno' ? 'Diurno (papel suave)' : 'Noturno (matizado no tema)'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                aria-pressed={currentMode === 'noturno'}
                onClick={() => handleModeChange('noturno')}
                className="p-3 rounded-xl border text-left transition-all flex items-start gap-2.5"
                style={{
                  backgroundColor: currentMode === 'noturno' ? 'var(--badge-bg)' : 'var(--bg-card)',
                  borderColor: currentMode === 'noturno' ? 'var(--accent-highlight)' : 'var(--border-base)',
                  boxShadow: currentMode === 'noturno' ? '0 0 0 1px var(--accent-highlight)' : undefined,
                }}
              >
                <Moon className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent-highlight)' }} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-cinzel text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                      Noturno
                    </span>
                    {currentMode === 'noturno' && (
                      <Check className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-highlight)' }} />
                    )}
                  </div>
                  <p className="text-[11px] font-crimson mt-0.5 leading-snug" style={{ color: 'var(--text-muted)' }}>
                    Superfícies escuras matizadas na cor do tema.
                  </p>
                </div>
              </button>

              <button
                type="button"
                aria-pressed={currentMode === 'diurno'}
                onClick={() => handleModeChange('diurno')}
                className="p-3 rounded-xl border text-left transition-all flex items-start gap-2.5"
                style={{
                  backgroundColor: currentMode === 'diurno' ? 'var(--badge-bg)' : 'var(--bg-card)',
                  borderColor: currentMode === 'diurno' ? 'var(--accent-highlight)' : 'var(--border-base)',
                  boxShadow: currentMode === 'diurno' ? '0 0 0 1px var(--accent-highlight)' : undefined,
                }}
              >
                <Sun className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent-highlight)' }} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-cinzel text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                      Diurno
                    </span>
                    {currentMode === 'diurno' && (
                      <Check className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-highlight)' }} />
                    )}
                  </div>
                  <p className="text-[11px] font-crimson mt-0.5 leading-snug" style={{ color: 'var(--text-muted)' }}>
                    Pergaminho e papéis suaves sem ofuscar.
                  </p>
                </div>
              </button>
            </div>

            <label
              className="flex items-center gap-3 min-h-11 text-xs rounded-xl border px-3 py-2 cursor-pointer"
              style={{
                borderColor: 'var(--border-base)',
                backgroundColor: 'var(--bg-card)',
                color: 'var(--text-secondary)',
              }}
            >
              <input
                type="checkbox"
                aria-label="Seguir aparência do sistema"
                className="w-4 h-4"
                checked={settings.followSystem !== false}
                onChange={(event) => {
                  const followSystem = event.target.checked;
                  const mode = followSystem ? getSystemThemeMode() : settings.mode;
                  onUpdateSettings({ ...settings, followSystem, mode });
                }}
              />
              <span>Seguir automaticamente o modo claro/escuro do aparelho</span>
            </label>
          </div>

          {/* Eixo 2: 20 Temas agrupados */}
          <div className="space-y-4">
            <span
              className="font-cinzel text-xs font-bold flex items-center gap-1.5 uppercase tracking-wider"
              style={{ color: 'var(--accent-title)' }}
            >
              <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--accent-highlight)' }} />
              2. Tema Visual ({THEME_PALETTES.length} paletas — mantém sua iluminação)
            </span>

            {THEME_GROUPS.map((groupName) => {
              const items = THEME_PALETTES.filter((item) => item.group === groupName);
              return (
                <section key={groupName} className="space-y-2">
                  <h3
                    className="flex items-center gap-1.5 text-[11px] font-cinzel font-bold uppercase tracking-wider"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <Layers className="w-3.5 h-3.5" style={{ color: 'var(--accent-highlight)' }} />
                    {groupName}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {items.map((opt) => {
                      const isSelected = settings.palette === opt.id;
                      const previewTokens = currentMode === 'diurno' ? opt.light : opt.dark;
                      const illustrated = hasIllustratedSkin(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => handleSelectPalette(opt.id)}
                          className="p-2.5 rounded-xl border text-left transition-all flex items-start gap-2.5"
                          style={{
                            backgroundColor: isSelected ? 'var(--badge-bg)' : 'var(--bg-card)',
                            borderColor: isSelected ? 'var(--accent-highlight)' : 'var(--border-base)',
                            boxShadow: isSelected ? '0 0 0 1px var(--accent-highlight)' : undefined,
                          }}
                        >
                          <div
                            className="w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 shadow-inner"
                            style={{
                              backgroundColor: previewTokens.bgApp,
                              borderColor: opt.swatch,
                            }}
                            aria-hidden="true"
                          >
                            <span
                              className="w-3.5 h-3.5 rounded-full"
                              style={{ backgroundColor: opt.swatch }}
                            />
                            <span
                              className="w-2.5 h-2.5 rounded-full -ml-1 border border-black/20"
                              style={{ backgroundColor: opt.swatchSecondary }}
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <span
                                className="font-cinzel text-xs font-bold truncate"
                                style={{ color: isSelected ? 'var(--accent-title)' : 'var(--text-primary)' }}
                              >
                                {opt.label}
                              </span>
                              {isSelected && (
                                <Check className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-highlight)' }} />
                              )}
                            </div>
                            <p
                              className="text-[11px] font-crimson leading-snug line-clamp-1"
                              style={{ color: 'var(--text-muted)' }}
                            >
                              {opt.desc}
                            </p>
                            <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                              <span
                                className="text-[10px] font-mono"
                                style={{ color: 'var(--text-dim)' }}
                              >
                                {opt.settingsHint}
                              </span>
                              {opt.id !== 'limpo' && (
                                <span
                                  className="text-[9px] font-mono px-1.5 py-0.5 rounded border"
                                  style={{
                                    borderColor: 'var(--border-subtle)',
                                    color: 'var(--text-secondary)',
                                    backgroundColor: 'var(--bg-surface)',
                                  }}
                                >
                                  {illustrated ? 'Ilustrado' : 'Vetorial'}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>

          {/* Tipografia */}
          <div className="space-y-2">
            <span
              className="font-cinzel text-xs font-bold flex items-center gap-1.5 uppercase tracking-wider"
              style={{ color: 'var(--accent-title)' }}
            >
              <Type className="w-3.5 h-3.5" style={{ color: 'var(--accent-highlight)' }} />
              3. Estilo de Tipografia
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {FONT_OPTIONS.map((opt) => {
                const isSelected = settings.fontFamily === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onUpdateSettings({ ...settings, fontFamily: opt.id })}
                    className="p-2.5 rounded-xl border text-left transition-all"
                    style={{
                      backgroundColor: isSelected ? 'var(--badge-bg)' : 'var(--bg-card)',
                      borderColor: isSelected ? 'var(--accent-highlight)' : 'var(--border-base)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-cinzel text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                        {opt.name}
                      </span>
                      {isSelected && (
                        <Check className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-highlight)' }} />
                      )}
                    </div>
                    <div className="text-[11px] font-crimson mt-0.5 leading-snug" style={{ color: 'var(--text-muted)' }}>
                      {opt.description}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Escala */}
          <div className="space-y-2">
            <span
              className="font-cinzel text-xs font-bold block uppercase tracking-wider"
              style={{ color: 'var(--accent-title)' }}
            >
              4. Escala de Leitura (Distância da Mesa)
            </span>
            <div className="grid grid-cols-3 gap-2">
              {FONT_SIZE_OPTIONS.map((opt) => {
                const isSelected = settings.fontSize === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onUpdateSettings({ ...settings, fontSize: opt.id })}
                    className="p-2 rounded-xl border text-center transition-all"
                    style={{
                      backgroundColor: isSelected ? 'var(--badge-bg)' : 'var(--bg-card)',
                      borderColor: isSelected ? 'var(--accent-highlight)' : 'var(--border-base)',
                      color: isSelected ? 'var(--accent-title)' : 'var(--text-secondary)',
                    }}
                  >
                    <div className="text-xs font-cinzel font-bold">{opt.name}</div>
                    <div className="text-[10px] font-mono mt-0.5" style={{ color: 'var(--text-dim)' }}>
                      {opt.scale}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Rodapé */}
        <div
          className="relative pt-4 border-t flex items-center justify-between gap-2 shrink-0 flex-wrap"
          style={{ borderColor: 'var(--border-base)' }}
        >
          <div className="text-xs font-crimson" style={{ color: 'var(--text-muted)' }}>
            Ativo:{' '}
            <strong className="font-cinzel" style={{ color: 'var(--accent-title)' }}>
              {activePaletteMeta.label}
            </strong>{' '}
            ({currentMode === 'diurno' ? 'Diurno' : 'Noturno'})
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 px-5 py-2 font-cinzel font-bold text-xs rounded-xl shadow-md transition-all"
            style={{
              backgroundColor: 'var(--accent-highlight)',
              color: currentMode === 'diurno' ? '#ffffff' : '#14100c',
            }}
          >
            Concluir
          </button>
        </div>
      </div>
    </div>
  );
};
