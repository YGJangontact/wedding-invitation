// Guest characters for the guestbook: small "round" figures with a sticker outline (the outline is CSS).
// A character is six digits — hair, hair colour, skin, clothes, face, prop — stored with each message.
export type Avatar = {h:number; c:number; k:number; s:number; f:number; p:number};

export const SKIN = ['#f6dcc6', '#ecc7a6', '#d7a985'];
export const HAIR_COLOR = ['#2b2220', '#5a3a2a', '#8d5d3b', '#b9b2aa'];
export const CLOTHES = ['#a3333a', '#4f6d8a', '#6b8a5e', '#d9a441', '#8a6fa8', '#3b3b3b'];
export const OPTIONS = [
  {key: 'h', label: '머리', items: ['짧게', '단발', '긴 머리', '묶음', '곱슬']},
  {key: 'c', label: '머리색', colors: HAIR_COLOR, items: ['검정', '짙은 갈색', '갈색', '은회색']},
  {key: 'k', label: '피부', colors: SKIN, items: ['밝은', '중간', '짙은']},
  {key: 's', label: '옷', colors: CLOTHES, items: ['빨강', '파랑', '초록', '노랑', '보라', '검정']},
  {key: 'f', label: '표정', items: ['웃음', '윙크', '감동']},
  {key: 'p', label: '소품', items: ['없음', '꽃', '풍선', '안경', '카네이션']},
] as const satisfies readonly {key: keyof Avatar; label: string; items: readonly string[]; colors?: readonly string[]}[];

// Eight ready-made guests of different ages, so most people pick with one tap.
export const PRESETS: Avatar[] = [
  {h:1,c:0,k:0,s:0,f:0,p:1}, {h:0,c:0,k:1,s:1,f:0,p:0}, {h:2,c:1,k:0,s:4,f:0,p:0}, {h:0,c:2,k:2,s:2,f:1,p:3},
  {h:3,c:1,k:1,s:3,f:0,p:2}, {h:4,c:3,k:0,s:5,f:2,p:4}, {h:0,c:3,k:1,s:1,f:0,p:3}, {h:2,c:0,k:2,s:0,f:1,p:1},
];

const KEYS = ['h', 'c', 'k', 's', 'f', 'p'] as const;
const LIMITS = [5, 4, 3, 6, 3, 5];
export const encode = (a: Avatar) => KEYS.map(k => a[k]).join('');
export function decode(code: unknown): Avatar | null {
  if (typeof code !== 'string' || !/^\d{6}$/.test(code)) return null;
  const n = [...code].map(Number);
  if (n.some((v, i) => v >= LIMITS[i])) return null;
  return {h:n[0], c:n[1], k:n[2], s:n[3], f:n[4], p:n[5]};
}
// Messages written before characters existed get a steady character picked from their id.
export const fallback = (id: number): Avatar => ({...PRESETS[id % PRESETS.length]});
export const same = (a: Avatar, b: Avatar) => KEYS.every(k => a[k] === b[k]);

const INK = '#2e2a28';
function hairBack(style: number, color: string) {
  if (style === 2) return `<path d="M10 30 Q10 9 30 9 Q50 9 50 30 L53 64 L7 64Z" fill="${color}"/>`;
  if (style === 3) return `<circle cx="30" cy="9" r="7.5" fill="${color}"/>`;
  return '';
}
function hairFront(style: number, color: string) {
  switch (style) {
    case 0: return `<path d="M12 31 Q11 12 30 12 Q49 12 48 31 Q45 21 30 21 Q16 21 12 31Z" fill="${color}"/>`;
    case 1: return `<path d="M11 36 Q9 11 30 11 Q51 11 49 36 L49 46 L43 46 L43 27 Q30 19 17 27 L17 46 L11 46Z" fill="${color}"/>`;
    case 2: return `<path d="M12 29 Q13 13 30 13 Q47 13 48 29 Q39 21 30 23 Q21 21 12 29Z" fill="${color}"/>`;
    case 3: return `<path d="M12 30 Q12 13 30 13 Q48 13 48 30 Q42 20 30 20 Q18 20 12 30Z" fill="${color}"/>`;
    default: return [[15,24],[20,17],[27,14],[34,14],[41,17],[46,24],[13,31],[47,31]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${color}"/>`).join('');
  }
}
function face(kind: number) {
  const mouth = `<path d="M26 41 Q30 45 34 41" stroke="${INK}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  const cheeks = '<circle cx="19" cy="39" r="2.6" fill="#ef9a9a" opacity=".6"/><circle cx="41" cy="39" r="2.6" fill="#ef9a9a" opacity=".6"/>';
  const eyes = kind === 0 ? `<path d="M20 34 Q23 30.5 26 34 M34 34 Q37 30.5 40 34" stroke="${INK}" stroke-width="1.7" fill="none" stroke-linecap="round"/>`
    : kind === 1 ? `<circle cx="23" cy="33" r="1.9" fill="${INK}"/><path d="M34 33.5 L40 33.5" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>`
    : `<circle cx="23" cy="33" r="2.3" fill="${INK}"/><circle cx="37" cy="33" r="2.3" fill="${INK}"/><circle cx="23.8" cy="32.2" r=".8" fill="#fff"/><circle cx="37.8" cy="32.2" r=".8" fill="#fff"/>`;
  return eyes + mouth + cheeks;
}
function prop(kind: number) {
  switch (kind) {
    case 1: return '<path d="M50 72 L50 60" stroke="#6b8a5e" stroke-width="1.6"/><circle cx="50" cy="57" r="3.5" fill="#f3b6c0"/><circle cx="46.5" cy="60" r="3" fill="#f7d36b"/><circle cx="53.5" cy="60" r="3" fill="#f3b6c0"/>';
    case 2: return '<path d="M51 72 Q55 58 53 46" stroke="#8a807a" stroke-width="1" fill="none"/><ellipse cx="53" cy="38" rx="6.5" ry="8" fill="#e7787f"/>';
    case 3: return `<g fill="none" stroke="${INK}" stroke-width="1.4"><circle cx="23" cy="33" r="5"/><circle cx="37" cy="33" r="5"/><path d="M28 33 H32"/></g>`;
    case 4: return '<path d="M50 75 L50 63" stroke="#6b8a5e" stroke-width="1.6"/><path d="M44 61 Q45 53 50 56 Q55 53 56 61 Q50 64.5 44 61Z" fill="#d9474f"/><path d="M45.5 58 Q50 60 54.5 58" stroke="#f0a0a6" stroke-width=".8" fill="none"/>';
    default: return '';
  }
}
export const avatarSvg = (a: Avatar) =>
  `<svg viewBox="0 0 60 80" aria-hidden="true">${hairBack(a.h, HAIR_COLOR[a.c])}<path d="M13 80 Q13 56 30 54 Q47 56 47 80Z" fill="${CLOTHES[a.s]}"/><circle cx="30" cy="32" r="18" fill="${SKIN[a.k]}"/>${hairFront(a.h, HAIR_COLOR[a.c])}${face(a.f)}${prop(a.p)}</svg>`;
// Placeholder couple until the real pair is drawn from the wedding photos.
export const groomSvg = () =>
  `<svg viewBox="0 0 60 80" aria-hidden="true"><path d="M11 80 Q11 55 30 53 Q49 55 49 80Z" fill="#2f3542"/><path d="M24 54 L30 70 L36 54Z" fill="#fff"/><path d="M27 58 L30 60 L33 58 L33 62 L30 60 L27 62Z" fill="#a3333a"/><circle cx="30" cy="32" r="18" fill="${SKIN[0]}"/>${hairFront(0, HAIR_COLOR[0])}${face(0)}</svg>`;
export const brideSvg = () =>
  `<svg viewBox="0 0 60 80" aria-hidden="true"><path d="M8 30 Q8 6 30 6 Q52 6 52 30 L57 80 L3 80Z" fill="#fff" opacity=".8" stroke="#e8dfd4"/>${hairBack(2, HAIR_COLOR[1])}<path d="M9 80 Q12 55 30 53 Q48 55 51 80Z" fill="#fffdf8" stroke="#e8dfd4"/><circle cx="30" cy="32" r="18" fill="${SKIN[0]}"/>${hairFront(2, HAIR_COLOR[1])}${face(0)}<circle cx="30" cy="68" r="4" fill="#f3b6c0"/></svg>`;
