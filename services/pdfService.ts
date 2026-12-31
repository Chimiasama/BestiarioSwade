import { jsPDF } from 'jspdf';
import type { Monster } from '../types';
import {
  THEME_PALETTE_MAP,
  type ThemePalette,
  isValidThemePalette,
} from './themeService';

export type PdfTemplate = 'simple' | 'complete' | 'card';
export type PdfTheme = 'parchment' | 'grimorio' | ThemePalette;

interface GeneratePdfOptions {
  theme?: PdfTheme;
  fileName?: string;
  hideSecrets?: boolean;
  /** Quando true e um tema de paleta é selecionado, usa papel claro para economia de tinta. */
  lightPaper?: boolean;
}

interface PdfColors {
  background: [number, number, number];
  cardBg: [number, number, number];
  text: [number, number, number];
  muted: [number, number, number];
  accent: [number, number, number];
  accentSoft: [number, number, number];
  border: [number, number, number];
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = Number.parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

/**
 * Sanitiza símbolos Unicode não suportados pelo WinAnsi (helvetica/times no jsPDF)
 * mantendo toda a acentuação PT-BR intacta.
 */
export function pdfSafe(input: string | number | undefined | null): string {
  if (input === undefined || input === null) return '';
  return String(input)
    .replace(/[\u00a0\u202f]/g, ' ')
    .replace(/[\u200b-\u200f\u2028\u2029\ufeff]/g, '')
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, '')
    .replace(/→|➔|➜/g, '->')
    .replace(/←/g, '<-')
    .replace(/−|–|‒/g, '-')
    .replace(/—/g, ' - ')
    .replace(/×/g, 'x')
    .replace(/≥/g, '>=')
    .replace(/≤/g, '<=')
    .replace(/≠/g, '!=')
    .replace(/◆|◇|▸|▪|■|□/g, '*')
    .replace(/●/g, '•')
    .replace(/○/g, 'o')
    .replace(/✓|✔/g, 'x')
    .replace(/✗|✘/g, 'X')
    .replace(/[“”„]/g, '"')
    .replace(/[‘’‚]/g, "'")
    .replace(/…/g, '...')
    .replace(/½/g, '1/2')
    .replace(/¼/g, '1/4')
    .replace(/¾/g, '3/4')
    .replace(/[^\x09\x0a\x0d\x20-\x7e\u00a0-\u00ff\u2022]/g, '');
}

export function resolvePdfColors(theme: PdfTheme = 'parchment', lightPaper = true): PdfColors {
  if (theme === 'parchment') {
    return {
      background: [248, 236, 212],
      cardBg: [253, 247, 235],
      text: [35, 24, 17],
      muted: [104, 78, 56],
      accent: [116, 61, 33],
      accentSoft: [238, 220, 192],
      border: [188, 158, 120],
    };
  }
  if (theme === 'grimorio') {
    return {
      background: [28, 22, 19],
      cardBg: [40, 32, 26],
      text: [248, 237, 219],
      muted: [190, 170, 144],
      accent: [245, 190, 101],
      accentSoft: [62, 42, 22],
      border: [120, 86, 46],
    };
  }
  if (isValidThemePalette(theme)) {
    const meta = THEME_PALETTE_MAP[theme];
    if (lightPaper) {
      return {
        background: meta.pdfPaperBg,
        cardBg: [255, 255, 255],
        text: hexToRgb(meta.light.textPrimary),
        muted: hexToRgb(meta.light.textMuted),
        accent: meta.pdfAccent,
        accentSoft: meta.pdfAccentSoft,
        border: hexToRgb(meta.light.borderSubtle),
      };
    }
    return {
      background: hexToRgb(meta.dark.bgApp),
      cardBg: hexToRgb(meta.dark.bgCard),
      text: hexToRgb(meta.dark.textPrimary),
      muted: hexToRgb(meta.dark.textMuted),
      accent: hexToRgb(meta.dark.accentHighlight),
      accentSoft: hexToRgb(meta.dark.badgeBg),
      border: hexToRgb(meta.dark.borderAccent),
    };
  }
  return resolvePdfColors('parchment', true);
}

const ATTRIBUTES = {
  agility: 'Agilidade',
  cunning: 'Astúcia',
  spirit: 'Espírito',
  strength: 'Força',
  vigor: 'Vigor',
} as const;

function slugify(name: string) {
  return name.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'criatura';
}

async function portrait(url: string): Promise<string | undefined> {
  if (!/^(?:https:\/\/|data:image\/|\/(?![\/\\]))/i.test(url) || url === '/book-creature.svg') return;

  const maxBytes = 4 * 1024 * 1024;
  if (url.length > maxBytes * 1.4) return;
  let bitmap: ImageBitmap | undefined;
  try {
    const response = await fetch(url, {
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(2500),
    });
    if (!response.ok || !response.body || !response.headers.get('content-type')?.startsWith('image/')) return;
    const reader = response.body.getReader();
    const chunks: BlobPart[] = [];
    let bytes = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel();
        return;
      }
      chunks.push(new Uint8Array(value));
    }
    bitmap = await createImageBitmap(new Blob(chunks, { type: response.headers.get('content-type')! }));
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 480 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) return;
    context.fillStyle = '#eadac5';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.8);
  } catch {
    // An unavailable portrait should not prevent offline PDF export.
  } finally {
    bitmap?.close();
  }
}

export async function generatePdf(monsters: Monster[], template: PdfTemplate, options: GeneratePdfOptions = {}) {
  const fileName = options.fileName || (monsters.length === 1
    ? `ficha-${slugify(monsters[0].name)}-${template}.pdf`
    : `bestiario-${template}.pdf`);
  if (!monsters.length) return { success: false, fileName, pageCount: 0, error: 'Nenhuma criatura selecionada.' };

  try {
    const card = template === 'card';
    const pdf = new jsPDF({ unit: 'mm', format: card ? [70, 120] : 'a4', compress: true, putOnlyUsedFonts: true });
    const colors = resolvePdfColors(options.theme ?? 'parchment', options.lightPaper !== false);
    const width = pdf.internal.pageSize.getWidth();
    const height = pdf.internal.pageSize.getHeight();
    const margin = card ? 6 : 13;
    const textWidth = width - margin * 2;
    let y = margin;

    const newPage = (add = true) => {
      if (add) pdf.addPage();
      pdf.setFillColor(...colors.background);
      pdf.rect(0, 0, width, height, 'F');
      pdf.setDrawColor(...colors.border);
      pdf.setLineWidth(0.5);
      pdf.rect(3, 3, width - 6, height - 6, 'S');
      pdf.setDrawColor(...colors.accent);
      pdf.setLineWidth(0.25);
      pdf.rect(4.2, 4.2, width - 8.4, height - 8.4, 'S');
      y = margin + 3;
    };

    function write(value: string, size: number, heading = false) {
      const safe = pdfSafe(value);
      if (!safe) return;
      pdf.setFont(heading ? 'times' : 'helvetica', heading ? 'bold' : 'normal');
      pdf.setFontSize(size);
      pdf.setTextColor(...(heading ? colors.accent : colors.text));
      const lineHeight = size * 0.46;
      const lines: string[] = pdf.splitTextToSize(safe, textWidth);
      for (const line of lines) {
        if (y + lineHeight > height - margin) newPage();
        y += lineHeight;
        pdf.text(line, margin, y);
      }
    }

    function drawCombatStrip(monster: Monster) {
      const items = [
        { label: 'MOV', value: pdfSafe(monster.movement) },
        { label: 'APARAR', value: pdfSafe(monster.parry) },
        { label: 'RESIST.', value: pdfSafe(monster.toughness) },
        { label: 'TAM.', value: pdfSafe(monster.size !== undefined ? (monster.size > 0 ? `+${monster.size}` : monster.size) : 0) },
      ];
      const boxH = card ? 11 : 14;
      const gap = 2;
      const boxW = (textWidth - gap * (items.length - 1)) / items.length;
      if (y + boxH + 3 > height - margin) newPage();
      y += 2;
      items.forEach((item, idx) => {
        const bx = margin + idx * (boxW + gap);
        pdf.setFillColor(...colors.cardBg);
        pdf.setDrawColor(...colors.border);
        pdf.setLineWidth(0.3);
        pdf.roundedRect(bx, y, boxW, boxH, 1.5, 1.5, 'FD');
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(card ? 5.5 : 6.5);
        pdf.setTextColor(...colors.muted);
        pdf.text(item.label, bx + boxW / 2, y + (card ? 4 : 5), { align: 'center' });
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(card ? 8.5 : 11);
        pdf.setTextColor(...colors.accent);
        pdf.text(item.value || '-', bx + boxW / 2, y + (card ? 9 : 11.2), { align: 'center' });
      });
      y += boxH + 3;
    }

    function section(label: string, content?: string) {
      if (!content?.trim()) return;
      if (y + 16 > height - margin) newPage();
      y += 2;
      write(label, card ? 10 : 13, true);
      write(content, card ? 9 : 11);
    }

    const portraits = new Map<string, { alias: string; width: number; height: number } | null>();
    async function addPortrait(url: string) {
      const existing = portraits.get(url);
      let data: string | undefined;
      if (existing === undefined) {
        data = await portrait(url);
        if (!data) {
          portraits.set(url, null);
          return;
        }
      } else if (!existing) {
        return;
      }
      const image = existing ?? pdf.getImageProperties(data!);
      const scale = Math.min(textWidth / image.width, (card ? 36 : 45) / image.height);
      const w = image.width * scale;
      const h = image.height * scale;
      if (y + h + 3 > height - margin) newPage();
      const alias = existing?.alias ?? `portrait-${portraits.size}`;
      pdf.addImage(data ?? alias, 'JPEG', (width - w) / 2, y + 3, w, h, alias, 'FAST');
      portraits.set(url, { alias, width: image.width, height: image.height });
      y += h + 5;
    }

    newPage(false);
    if (template === 'simple') write('Lista Rápida do Mestre', 22, true);

    for (const [index, monster] of monsters.entries()) {
      if (template !== 'simple' && index > 0) newPage();
      if (template === 'simple' && y + 24 > height - margin) newPage();
      y += 2;
      const badge = monster.referenceOnly ? '[MODELO]' : monster.isWildCard ? '[CARTA SELVAGEM]' : '[EXTRA]';
      write(monster.name, card ? 16 : template === 'simple' ? 14 : 24, true);
      write([monster.race, monster.archetype, badge].filter(Boolean).join('  |  '), card ? 8.5 : 10);

      if (template !== 'simple') await addPortrait(monster.imageUrl);
      drawCombatStrip(monster);
      if (template === 'simple') continue;

      const attributes = Object.entries(ATTRIBUTES).map(([key, label]) =>
        `${label}: ${monster.attributes[key as keyof typeof ATTRIBUTES]}`).join('  |  ');
      section('Atributos', attributes);
      const history = options.hideSecrets ? undefined : monster.history;
      if (card) {
        write(monster.sourcebook, 8);
        newPage();
        write(monster.name, 14, true);
      }

      section('Perícias', monster.skills.join(', '));
      section('Armas e ataques', monster.weapons);
      section('Poderes', monster.powers);
      section('Habilidades especiais', (card ? monster.abilities.slice(0, 4) : monster.abilities)
        .map(ability => `${ability.name}: ${ability.description}`).join('\n'));
      if (!card) {
        section('Vantagens', monster.advantages?.join(', '));
        section('Complicações', monster.complications?.join(', '));
        section('Equipamento', monster.equipment);
        section('Fonte', monster.sourcebook);
      }
      section('História e origem', history);
    }

    pdf.save(fileName);
    return { success: true, fileName, pageCount: pdf.getNumberOfPages() };
  } catch (error) {
    console.error('Erro ao gerar PDF:', error);
    return { success: false, fileName, pageCount: 0, error: 'Não foi possível gerar o PDF.' };
  }
}
