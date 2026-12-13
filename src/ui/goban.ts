import type { Plateau } from '../engine/plateau';
import type { Position } from '../engine/types';
import type { PierrePrise } from './effets';

const SVG = 'http://www.w3.org/2000/svg';
const CASE = 40; // taille d'une case dans le repère SVG
const MARGE = 30;

function el<K extends keyof SVGElementTagNameMap>(
  nom: K,
  attrs: Record<string, string | number>,
): SVGElementTagNameMap[K] {
  const e = document.createElementNS(SVG, nom);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  return e;
}

/** Points de repère (hoshi) d'un goban 9×9. */
const HOSHI: Position[] = [
  { x: 2, y: 2 }, { x: 6, y: 2 }, { x: 4, y: 4 }, { x: 2, y: 6 }, { x: 6, y: 6 },
];

export interface OptionsGoban {
  /** Intersections repérées par un point rouge (libertés, solution d'un exercice…). */
  reperes?: Position[];
  /** Dernière pierre posée, marquée d'un anneau. */
  dernier?: Position;
  /** Pierres qui viennent d'être capturées : elles s'estompent avec un halo rouge. */
  fantomes?: PierrePrise[];
  /** Pierre qui vient d'être posée : elle « tombe » sur le plateau. */
  neuve?: Position;
}

/**
 * Dessine le plateau en SVG. `surClic` reçoit l'intersection cliquée ; sans `surClic`,
 * le goban est une simple illustration (aucune zone cliquable).
 */
export function dessinerGoban(plateau: Plateau, surClic?: (pos: Position) => void, options: OptionsGoban = {}): SVGSVGElement {
  const n = plateau.taille;
  const cote = MARGE * 2 + CASE * (n - 1);
  const svg = el('svg', { viewBox: `0 0 ${cote} ${cote}`, class: 'goban', role: 'img', 'aria-label': 'Goban' });
  svg.append(el('rect', { x: 0, y: 0, width: cote, height: cote, class: 'bois' }));

  for (let i = 0; i < n; i++) {
    const p = MARGE + i * CASE;
    svg.append(el('line', { x1: MARGE, y1: p, x2: cote - MARGE, y2: p, class: 'ligne' }));
    svg.append(el('line', { x1: p, y1: MARGE, x2: p, y2: cote - MARGE, class: 'ligne' }));
  }
  if (n === 9) {
    for (const h of HOSHI) {
      svg.append(el('circle', { cx: MARGE + h.x * CASE, cy: MARGE + h.y * CASE, r: 4, class: 'hoshi' }));
    }
  }

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const cx = MARGE + x * CASE;
      const cy = MARGE + y * CASE;
      const couleur = plateau.lire({ x, y });
      if (couleur !== null) {
        const neuve = options.neuve && options.neuve.x === x && options.neuve.y === y;
        svg.append(el('circle', { cx, cy, r: CASE * 0.46, class: `pierre ${couleur}${neuve ? ' neuve' : ''}` }));
      }
      if (options.dernier && options.dernier.x === x && options.dernier.y === y) {
        svg.append(el('circle', { cx, cy, r: CASE * 0.22, class: `dernier ${couleur ?? ''}` }));
      }
      if (surClic) {
        // Zone cliquable transparente sur chaque intersection.
        const zone = el('rect', { x: cx - CASE / 2, y: cy - CASE / 2, width: CASE, height: CASE, class: 'zone', 'data-x': x, 'data-y': y });
        zone.addEventListener('click', () => surClic({ x, y }));
        svg.append(zone);
      }
    }
  }
  for (const f of options.fantomes ?? []) {
    const cx = MARGE + f.pos.x * CASE;
    const cy = MARGE + f.pos.y * CASE;
    svg.append(el('circle', { cx, cy, r: CASE * 0.46, class: 'halo' }));
    svg.append(el('circle', { cx, cy, r: CASE * 0.46, class: `pierre ${f.couleur} fantome` }));
  }
  for (const r of options.reperes ?? []) {
    svg.append(el('circle', { cx: MARGE + r.x * CASE, cy: MARGE + r.y * CASE, r: 6, class: 'repere' }));
  }
  return svg;
}
