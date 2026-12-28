import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const ASSETS = path.join(ROOT, 'assets');

// Neutral glass surfaces. Green is reserved for the contribution squares.
export const THEMES = [
  {
    name: 'dark', bg: '#010409', bgTop: '#0b0f15', border: '#21262d', grid: '#ffffff0b', gridStrong: '#ffffff14', green: '#3fb950', cellEdge: '#ffffff0d',
    text: '#f0f6fc', muted: '#9198a1', light: '#ffffff', glow: 0.06, cell: 0.05, halo: 0.07,
    glass: ['#ffffff1f', '#ffffff0a', '#ffffff12'], rim: ['#ffffff80', '#ffffff1a', '#ffffff40'],
    ramp: ['#151b23', '#033a16', '#196c2e', '#2ea043', '#56d364'],
  },
  {
    name: 'light', bg: '#f3f5f8', bgTop: '#ffffff', border: '#d1d9e0', grid: '#1f23280b', gridStrong: '#1f232812', green: '#1a7f37', cellEdge: '#1f23280d',
    text: '#1f2328', muted: '#59636e', light: '#59636e', glow: 0.08, cell: 0.045, halo: 0.06,
    glass: ['#ffffff', '#ffffff80', '#ffffffd9'], rim: ['#ffffff', '#8c959f66', '#8c959fb3'],
    ramp: ['#e4e8ed', '#aceebb', '#4ac26b', '#2da44e', '#116329'],
  },
];

const FONTS = {
  400: ['Mona Sans', 'mona-regular.woff2'],
  600: ['Mona Sans', 'mona-semibold.woff2'],
  mono: ['Monaspace Neon', 'monaspace-neon.woff2'],
};
export const SANS = "'Mona Sans',-apple-system,'Segoe UI',Helvetica,Arial,sans-serif";
export const MONO = "'Monaspace Neon',ui-monospace,Menlo,Consolas,monospace";

export const escapeXml = (value) =>
  String(value).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function fontFaces(keys) {
  return keys.map((key) => {
    const [family, file] = FONTS[key];
    const data = fs.readFileSync(path.join(ASSETS, 'fonts', file)).toString('base64');
    return `@font-face{font-family:'${family}';font-weight:${key === 'mono' ? 400 : key};src:url(data:font/woff2;base64,${data}) format('woff2')}`;
  }).join('');
}

export function svg(t, { width, height, title, fonts, css = '', defs = '', body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="t">
<title id="t">${escapeXml(title)}</title>
<style>${fontFaces(fonts)}
${css}
.beam{animation:beam 9s cubic-bezier(.45,0,.55,1) infinite both}@keyframes beam{from{transform:translate(0,0)}60%,to{transform:translate(var(--x,0),var(--y,0))}}
.cell{animation:cell 10s ease-in-out infinite both}@keyframes cell{0%,60%,to{opacity:0}25%{opacity:1}}
.still{display:none}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.motion{display:none}.still{display:inline}}
</style>
<defs>${glassDefs(t)}${defs}</defs>
${body}
</svg>
`;
}

// Repeatable pseudo-random numbers, so rebuilding does not change the images.
const noise = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

const GRID = 24;

// Dark glass panel: a fading grid where a few squares light up, and a gradient light that glides along the border and rests.
// Use one per image: its ids are fixed.
export function card(t, x, y, width, height, { rx = 16, seed = 1, delay = 0, beams } = {}) {
  const columns = Math.floor(width / GRID);
  const rows = Math.max(1, Math.floor(height / GRID));
  const cells = Array.from({ length: Math.round((columns * rows) / 70) + 2 }, (_, i) => {
    const column = Math.floor(columns * (0.35 + 0.65 * noise(seed * 31 + i)));
    const row = Math.floor(rows * noise(seed * 57 + i * 3));
    return `<rect class="cell" style="animation-delay:${(-10 * noise(seed * 13 + i * 7)).toFixed(2)}s" x="${column * GRID + 1}" y="${row * GRID + 1}" width="${GRID - 1}" height="${GRID - 1}" fill="${t.light}" fill-opacity="${t.cell}"/>`;
  }).join('');
  const border = `x=".5" y=".5" width="${width - 1}" height="${height - 1}" rx="${rx}"`;
  // The light enters at the top left, follows the border down the right side, leaves and rests.
  const reach = 100;
  const route = `M${-reach} .5H${width - rx}A${rx} ${rx} 0 0 1 ${width - 0.5} ${rx}V${height + reach}`;
  const travel = `<animateMotion path="${route}" dur="7s" begin="${(delay - 7).toFixed(2)}s" repeatCount="indefinite" calcMode="spline" keyPoints="0;1;1" keyTimes="0;.55;1" keySplines=".45 0 .55 1;0 0 1 1"/>`;
  const tail = `<stop stop-color="${t.light}" stop-opacity="0"/><stop offset="1" stop-color="${t.light}"/>`;
  const gridBeams = beams ? `<g class="motion" opacity=".6"><rect class="beam" style="--x:${width + 180}px;animation-delay:1.5s" x="-170" y="${beams.y}" width="170" height="1" fill="url(#beam-x)"/><rect class="beam" style="--y:${height + 120}px;animation-delay:4s" x="${beams.x}" y="-110" width="1" height="110" fill="url(#beam-y)"/></g>` : '';
  return `<defs><linearGradient id="beam-x">${tail}</linearGradient><linearGradient id="beam-y" x2="0" y2="1">${tail}</linearGradient>
<radialGradient id="light"><stop stop-color="${t.light}"/><stop offset=".3" stop-color="${t.light}" stop-opacity=".6"/><stop offset=".65" stop-color="${t.light}" stop-opacity=".16"/><stop offset="1" stop-color="${t.light}" stop-opacity="0"/></radialGradient>
<mask id="edge" maskUnits="userSpaceOnUse" x="-2" y="-2" width="${width + 4}" height="${height + 4}"><rect ${border} fill="none" stroke="#fff" stroke-width="1.5"/></mask>
<pattern id="grid" width="${GRID}" height="${GRID}" patternUnits="userSpaceOnUse"><path d="M.5 ${GRID}V.5H${GRID}" fill="none" stroke="${beams ? t.gridStrong : t.grid}"/></pattern>
<radialGradient id="fade" cx=".85" cy=".1" r=".95"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></radialGradient>
<mask id="mask"><rect width="${width}" height="${height}" fill="url(#fade)"/></mask><clipPath id="panel"><rect ${border}/></clipPath>
<linearGradient id="surface" x2="0" y2="1"><stop stop-color="${t.bgTop}"/><stop offset=".6" stop-color="${t.bg}"/></linearGradient>
<radialGradient id="glow"><stop stop-color="${t.light}" stop-opacity="${t.glow}"/><stop offset="1" stop-color="${t.light}" stop-opacity="0"/></radialGradient></defs>
<g transform="translate(${x} ${y})"><rect ${border} fill="url(#surface)" stroke="${t.border}"/>
<g clip-path="url(#panel)"><ellipse cx="${(width * 0.72).toFixed(0)}" cy="${(height * 0.2).toFixed(0)}" rx="300" ry="${Math.min(220, height).toFixed(0)}" fill="url(#glow)"/>
<g mask="url(#mask)"><rect width="${width}" height="${height}" fill="url(#grid)"/><g class="motion">${cells}</g></g>${gridBeams}
<g class="motion"><ellipse rx="150" ry="70" fill="url(#light)" opacity="${t.halo}">${travel}</ellipse></g></g>
<rect x="1.5" y="1.5" width="${width - 3}" height="${height - 3}" rx="${rx - 1}" fill="none" stroke="url(#rim)" stroke-opacity=".45"/>
<g class="motion" mask="url(#edge)"><circle r="${reach}" fill="url(#light)">${travel}</circle></g></g>`;
}

// Liquid glass, drawn with plain SVG so it works inside GitHub's image tags: a soft tint and a bright rim.
export function glass(t, x, y, width, height, rx = height / 2) {
  const shape = (inset) => `x="${(x + inset).toFixed(1)}" y="${(y + inset).toFixed(1)}" width="${(width - inset * 2).toFixed(1)}" height="${(height - inset * 2).toFixed(1)}" rx="${rx - inset}"`;
  return `<rect ${shape(0)} fill="${t.bg}" fill-opacity=".55"/><rect ${shape(0)} fill="url(#tint)"/><rect ${shape(0.5)} fill="none" stroke="url(#rim)"/><rect ${shape(2)} fill="none" stroke="url(#inner)"/>`;
}

const glassDefs = (t) => `<linearGradient id="tint" x2="0" y2="1"><stop stop-color="${t.glass[0]}"/><stop offset=".55" stop-color="${t.glass[1]}"/><stop offset="1" stop-color="${t.glass[2]}"/></linearGradient>
<linearGradient id="rim" x2="1" y2="1"><stop stop-color="${t.rim[0]}"/><stop offset=".45" stop-color="${t.rim[1]}"/><stop offset="1" stop-color="${t.rim[2]}"/></linearGradient>
<linearGradient id="inner" x2="0" y2="1"><stop stop-color="${t.rim[0]}" stop-opacity=".35"/><stop offset=".35" stop-color="${t.rim[0]}" stop-opacity="0"/></linearGradient>`;

export const arrow = (x, y, color) =>
  `<path d="M${x} ${y + 9}l9-9m-7 0h7v7" fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;

export function write(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
  console.log(`${(content.length / 1024).toFixed(0).padStart(4)} KB  ${path.relative(ROOT, file)}`);
}
