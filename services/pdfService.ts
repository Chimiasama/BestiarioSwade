import { jsPDF } from 'jspdf';
import type { Monster } from '../types';

export type PdfTemplate = 'simple' | 'complete' | 'card';
export type PdfTheme = 'parchment' | 'grimorio';

interface GeneratePdfOptions {
  theme?: PdfTheme;
  fileName?: string;
  hideSecrets?: boolean;
}

const themes = {
  parchment: { background: '#f8ecd4', text: '#231811', accent: '#743d21' },
  grimorio: { background: '#1c1613', text: '#f8eddb', accent: '#f5be65' },
};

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
    const theme = themes[options.theme ?? 'parchment'];
    const width = pdf.internal.pageSize.getWidth();
    const height = pdf.internal.pageSize.getHeight();
    const margin = card ? 6 : 13;
    const textWidth = width - margin * 2;
    let y = margin;

    const newPage = (add = true) => {
      if (add) pdf.addPage();
      pdf.setFillColor(theme.background);
      pdf.rect(0, 0, width, height, 'F');
      pdf.setDrawColor(theme.accent);
      pdf.rect(3, 3, width - 6, height - 6, 'S');
      y = margin + 3;
    };

    function write(value: string, size: number, heading = false) {
      pdf.setFont(heading ? 'times' : 'helvetica', heading ? 'bold' : 'normal');
      pdf.setFontSize(size);
      pdf.setTextColor(heading ? theme.accent : theme.text);
      const lineHeight = size * 0.46;
      const lines: string[] = pdf.splitTextToSize(value, textWidth);
      for (const line of lines) {
        if (y + lineHeight > height - margin) newPage();
        y += lineHeight;
        pdf.text(line, margin, y);
      }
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
      // jsPDF accepts a registered alias in place of the image data on subsequent pages.
      pdf.addImage(data ?? alias, 'JPEG', (width - w) / 2, y + 3, w, h, alias, 'FAST');
      portraits.set(url, { alias, width: image.width, height: image.height });
      y += h + 5;
    }

    const combatLine = (monster: Monster) => [
      `Movimentação: ${monster.movement}`, `Aparar: ${monster.parry}`, `Resistência: ${monster.toughness}`,
      ...(monster.size === undefined ? [] : [`Tamanho: ${monster.size}`]),
    ].join('  |  ');

    newPage(false);
    if (template === 'simple') write('Lista Rápida do Mestre', 22, true);

    for (const [index, monster] of monsters.entries()) {
      if (template !== 'simple' && index > 0) newPage();
      if (template === 'simple' && y + 20 > height - margin) newPage();
      y += 2;
      write(monster.name, card ? 16 : template === 'simple' ? 14 : 24, true);
      write([monster.race, monster.archetype, monster.isWildCard ? 'Carta Selvagem' : 'Extra'].filter(Boolean).join('  |  '), card ? 9 : 10);

      if (template !== 'simple') await addPortrait(monster.imageUrl);
      write(combatLine(monster), card ? 9 : 11);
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
