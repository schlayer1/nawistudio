import { FigurePreset } from '../types/figure';

const LOCAL_PRESET_KEY = 'hbs_nawistudio_local_presets_v1';

export function serializeSvgElement(svgEl: SVGSVGElement): string {
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');

  // Sicherstellen, dass Export ein weißes Papier oder definierten Hintergrund hat
  const vb = clone.getAttribute('viewBox') || '0 0 640 420';
  const [, , w, h] = vb.split(/\s+/).map(Number);
  if (!clone.getAttribute('width') && Number.isFinite(w)) clone.setAttribute('width', String(w));
  if (!clone.getAttribute('height') && Number.isFinite(h)) clone.setAttribute('height', String(h));

  // Entferne reine UI-Helper-Klassen/Attribute (z. B. Drag-Handles)
  clone.querySelectorAll('[data-export-ignore="true"]').forEach((el) => el.remove());

  return new XMLSerializer().serializeToString(clone);
}

export async function svgToPngBlob(svgEl: SVGSVGElement, scale = 3): Promise<Blob> {
  const svgString = serializeSvgElement(svgEl);
  const vb = (svgEl.getAttribute('viewBox') || '0 0 640 420').split(/\s+/).map(Number);
  const width = Math.max(100, vb[2] || svgEl.clientWidth || 640);
  const height = Math.max(100, vb[3] || svgEl.clientHeight || 420);

  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = (err) => reject(err);
      image.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D Kontext nicht verfügbar');

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((png) => {
        if (png) resolve(png);
        else reject(new Error('PNG-Konvertierung fehlgeschlagen'));
      }, 'image/png');
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function copySvgAsPngToClipboard(svgEl: SVGSVGElement): Promise<void> {
  const pngBlob = await svgToPngBlob(svgEl, 3);
  if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]);
    return;
  }
  throw new Error('Zwischenablage für Bilder wird in diesem Browser nicht unterstützt.');
}

export function downloadSvg(svgEl: SVGSVGElement, filename: string): void {
  const svgString = serializeSvgElement(svgEl);
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  triggerDownload(blob, filename.endsWith('.svg') ? filename : `${filename}.svg`);
}

export async function downloadPng(svgEl: SVGSVGElement, filename: string): Promise<void> {
  const pngBlob = await svgToPngBlob(svgEl, 3);
  triggerDownload(pngBlob, filename.endsWith('.png') ? filename : `${filename}.png`);
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function encodeShareState(payload: Record<string, unknown>): string {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeShareState<T = Record<string, unknown>>(encoded: string): T | null {
  try {
    const padded = encoded.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((encoded.length + 3) % 4);
    const bin = atob(padded);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return JSON.parse(new TextDecoder().decode(bytes)) as T;
  } catch {
    return null;
  }
}

export function loadLocalPresets(figureId: string): FigurePreset[] {
  try {
    const raw = localStorage.getItem(LOCAL_PRESET_KEY);
    if (!raw) return [];
    const all = JSON.parse(raw) as Record<string, FigurePreset[]>;
    return Array.isArray(all[figureId]) ? all[figureId] : [];
  } catch {
    return [];
  }
}

export function saveLocalPreset(figureId: string, preset: FigurePreset): FigurePreset[] {
  try {
    const raw = localStorage.getItem(LOCAL_PRESET_KEY);
    const all: Record<string, FigurePreset[]> = raw ? JSON.parse(raw) : {};
    const list = Array.isArray(all[figureId]) ? all[figureId] : [];
    const next = [preset, ...list.filter((p) => p.id !== preset.id)].slice(0, 20);
    all[figureId] = next;
    localStorage.setItem(LOCAL_PRESET_KEY, JSON.stringify(all));
    return next;
  } catch {
    return [];
  }
}

export function deleteLocalPreset(figureId: string, presetId: string): FigurePreset[] {
  try {
    const raw = localStorage.getItem(LOCAL_PRESET_KEY);
    if (!raw) return [];
    const all: Record<string, FigurePreset[]> = JSON.parse(raw);
    const next = (all[figureId] || []).filter((p) => p.id !== presetId);
    all[figureId] = next;
    localStorage.setItem(LOCAL_PRESET_KEY, JSON.stringify(all));
    return next;
  } catch {
    return [];
  }
}
