import React from 'react';
import { THEME_PALETTE_MAP, type ThemePalette } from '../services/themeService';
import { getThemeSkin } from '../services/themeSkins';

interface ThemeBackdropProps {
  palette: ThemePalette;
  /** Quando false (ex.: dentro de uma ficha aberta), oculta os cantos globais para não duplicar. */
  showCorners?: boolean;
}

/**
 * Camada decorativa atrás da interface.
 * - Usa skin ilustrada (WebP) quando registrada em THEME_SKINS.
 * - Caso contrário, renderiza ornamentos vetoriais SVG leves por tema.
 * - Estritamente pointer-events-none e atrás do conteúdo (z-0), sem bloquear toque nem leitura.
 */
export const ThemeBackdrop: React.FC<ThemeBackdropProps> = ({ palette, showCorners = true }) => {
  if (palette === 'limpo') return null;

  const skin = getThemeSkin(palette);
  if (skin) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none select-none fixed inset-0 z-0 overflow-hidden no-print"
      >
        <img
          src={skin.pageBg}
          alt=""
          decoding="async"
          className="w-full h-full object-cover object-center opacity-45 dark:opacity-15 dark:brightness-75 dark:contrast-125"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 72% 64% at 50% 45%, color-mix(in srgb, var(--bg-app) 30%, transparent), color-mix(in srgb, var(--bg-app) 8%, transparent) 78%)',
          }}
        />
        {showCorners && skin.cornerTl && (
          <img
            src={skin.cornerTl}
            alt=""
            decoding="async"
            className="absolute top-14 sm:top-16 -left-2 w-24 sm:w-32 lg:w-40 opacity-85 dark:opacity-50 drop-shadow-sm"
          />
        )}
        {showCorners && skin.cornerTr && (
          <img
            src={skin.cornerTr}
            alt=""
            decoding="async"
            className="absolute top-14 sm:top-16 -right-2 w-24 sm:w-32 lg:w-40 opacity-85 dark:opacity-50 drop-shadow-sm"
          />
        )}
        {showCorners && skin.cornerBl && (
          <img
            src={skin.cornerBl}
            alt=""
            decoding="async"
            className="absolute bottom-0 left-0 w-24 sm:w-36 lg:w-44 opacity-85 dark:opacity-50 drop-shadow-sm"
          />
        )}
        {showCorners && skin.cornerBr && (
          <img
            src={skin.cornerBr}
            alt=""
            decoding="async"
            className="absolute bottom-0 right-0 w-24 sm:w-36 lg:w-44 opacity-85 dark:opacity-50 drop-shadow-sm"
          />
        )}
      </div>
    );
  }

  const meta = THEME_PALETTE_MAP[palette] ?? THEME_PALETTE_MAP.pulp;
  const stroke = 'var(--accent-highlight)';
  const strokeSoft = 'var(--border-accent)';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none fixed inset-0 z-0 overflow-hidden no-print"
    >
      <div
        className="absolute inset-0 opacity-80 dark:opacity-65"
        style={{
          background: `radial-gradient(56rem 28rem at 0% 0%, var(--swade-glow), transparent 62%), radial-gradient(48rem 26rem at 100% 100%, var(--swade-glow), transparent 64%)`,
        }}
      />

      {showCorners && (palette === 'floresta' || palette === 'wuxia') && (
        <>
          <svg viewBox="0 0 260 220" className="absolute top-14 left-0 w-44 sm:w-60 opacity-[0.14] dark:opacity-[0.20]" fill="none">
            <path d="M-8,18 C52,32 108,8 168,54 C204,82 232,78 256,104" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
            <path d="M36,28 C48,72 38,118 82,162 C110,188 134,196 158,214" stroke={strokeSoft} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M68,20 C84,-2 110,6 102,26 C88,34 74,30 68,20Z" fill={stroke} opacity="0.6" />
            <path d="M138,38 C156,14 184,22 174,44 C158,50 144,46 138,38Z" fill={strokeSoft} opacity="0.65" />
            <path d="M60,118 C36,112 30,140 52,148 C66,142 68,128 60,118Z" fill={stroke} opacity="0.55" />
          </svg>
          <svg viewBox="0 0 260 220" className="absolute bottom-0 right-0 w-44 sm:w-60 opacity-[0.14] dark:opacity-[0.20] rotate-180" fill="none">
            <path d="M-8,18 C52,32 108,8 168,54 C204,82 232,78 256,104" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
            <path d="M36,28 C48,72 38,118 82,162" stroke={strokeSoft} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M68,20 C84,-2 110,6 102,26 C88,34 74,30 68,20Z" fill={stroke} opacity="0.6" />
            <path d="M138,38 C156,14 184,22 174,44 C158,50 144,46 138,38Z" fill={strokeSoft} opacity="0.65" />
          </svg>
        </>
      )}

      {showCorners && (palette === 'scifi' || palette === 'cyberpunk' || palette === 'dossie' || palette === 'forja' || palette === 'pos-apocalipse') && (
        <>
          <svg viewBox="0 0 200 180" className="absolute top-16 left-2 w-36 sm:w-48 opacity-[0.16] dark:opacity-[0.24]" fill="none">
            <path d="M8,152 L8,34 L34,8 L178,8" stroke={stroke} strokeWidth="2.2" />
            <path d="M22,124 L22,42 L42,22 L126,22" stroke={strokeSoft} strokeWidth="1.2" strokeDasharray={palette === 'dossie' ? '6 5' : undefined} />
            <circle cx="34" cy="8" r="3" fill={stroke} />
          </svg>
          <svg viewBox="0 0 200 180" className="absolute bottom-2 right-2 w-36 sm:w-48 opacity-[0.16] dark:opacity-[0.24] rotate-180" fill="none">
            <path d="M8,152 L8,34 L34,8 L178,8" stroke={stroke} strokeWidth="2.2" />
            <path d="M22,124 L22,42 L42,22 L126,22" stroke={strokeSoft} strokeWidth="1.2" strokeDasharray={palette === 'dossie' ? '6 5' : undefined} />
            <circle cx="34" cy="8" r="3" fill={stroke} />
          </svg>
        </>
      )}

      {showCorners && (palette === 'horror' || palette === 'noite-mistica') && (
        <>
          <svg viewBox="0 0 220 220" className="absolute top-14 left-0 w-40 sm:w-52 opacity-[0.14] dark:opacity-[0.22]" fill="none">
            {[0, 18, 36, 54, 72, 90].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return (
                <line key={deg} x1="0" y1="0" x2={Math.cos(rad) * 195} y2={Math.sin(rad) * 195} stroke={stroke} strokeWidth="1.2" />
              );
            })}
            {[42, 86, 130, 174].map((r) => (
              <path key={r} d={`M${r},0 Q${r * 0.72},${r * 0.72} 0,${r}`} stroke={strokeSoft} strokeWidth="1.1" />
            ))}
          </svg>
          <svg viewBox="0 0 200 220" className="absolute bottom-0 right-2 w-36 sm:w-44 opacity-[0.14] dark:opacity-[0.20]" fill="none">
            <path d="M20,220 L20,108 Q20,38 100,10 Q180,38 180,108 L180,220" stroke={stroke} strokeWidth="2.6" />
            <path d="M40,220 L40,116 Q40,58 100,34 Q160,58 160,116 L160,220" stroke={strokeSoft} strokeWidth="1.4" />
          </svg>
        </>
      )}

      {showCorners && (palette === 'arcano' || palette === 'cosmico') && (
        <svg viewBox="0 0 340 340" className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[26rem] h-[26rem] max-w-[90vw] opacity-[0.09] dark:opacity-[0.14]" fill="none">
          <circle cx="170" cy="170" r="150" stroke={stroke} strokeWidth="1.8" />
          <circle cx="170" cy="170" r="128" stroke={strokeSoft} strokeWidth="1.1" strokeDasharray="7 6" />
          <circle cx="170" cy="170" r="92" stroke={stroke} strokeWidth="1.3" />
          <polygon points="170,32 289,238 51,238" stroke={strokeSoft} strokeWidth="1.3" />
          <polygon points="170,308 289,102 51,102" stroke={stroke} strokeWidth="1.1" />
        </svg>
      )}

      {showCorners && (palette === 'geleira' || palette === 'mares') && (
        <svg viewBox="0 0 220 220" className="absolute top-14 right-2 w-40 sm:w-56 opacity-[0.14] dark:opacity-[0.20]" fill="none">
          <g transform="translate(110 110)" stroke={stroke} strokeWidth="2" strokeLinecap="round">
            {[0, 60, 120].map((deg) => (
              <g key={deg} transform={`rotate(${deg})`}>
                <line x1="0" y1="-84" x2="0" y2="84" />
                <polyline points="-14,-52 0,-38 14,-52" />
                <polyline points="-14,52 0,38 14,52" />
              </g>
            ))}
            <polygon points="0,-20 17,-10 17,10 0,20 -17,10 -17,-10" stroke={strokeSoft} strokeWidth="1.6" />
          </g>
        </svg>
      )}

      {showCorners && (palette === 'pulp' || palette === 'fantasia' || palette === 'deadlands' || palette === 'steampunk' || palette === 'noir' || palette === 'herois') && (
        <>
          <svg viewBox="0 0 180 180" className="absolute top-14 left-0 w-32 sm:w-44 opacity-[0.15] dark:opacity-[0.22]" fill="none">
            <path d="M12,150 L12,12 L150,12" stroke={stroke} strokeWidth={palette === 'herois' ? '3.5' : '2.2'} />
            <path d="M26,110 L26,26 L110,26" stroke={strokeSoft} strokeWidth="1.4" />
            <polygon points="26,16 36,26 26,36 16,26" fill={stroke} opacity="0.6" />
          </svg>
          <svg viewBox="0 0 180 180" className="absolute bottom-0 right-0 w-32 sm:w-44 opacity-[0.15] dark:opacity-[0.22] rotate-180" fill="none">
            <path d="M12,150 L12,12 L150,12" stroke={stroke} strokeWidth={palette === 'herois' ? '3.5' : '2.2'} />
            <path d="M26,110 L26,26 L110,26" stroke={strokeSoft} strokeWidth="1.4" />
            <polygon points="26,16 36,26 26,36 16,26" fill={meta.swatchSecondary} opacity="0.55" />
          </svg>
        </>
      )}
    </div>
  );
};
