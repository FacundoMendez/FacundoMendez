// Static images: hero, LinkedIn button, work history, stack and changelog. Run `npm run build:assets` after editing the content below.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import subsetFont from 'subset-font';
import * as icons from 'simple-icons';
import { ROOT, ASSETS, THEMES, SANS, MONO, escapeXml, svg, card, glass, arrow, write } from './lib/svg.mjs';

const NAME = 'Facundo Mendez';
const TAGLINE = 'Senior Frontend Engineer, building web products since 2020.';
const TRAITS = ['Detail-oriented to the last pixel', 'Independent, and a team player', 'Product-minded', 'Involved from idea to launch'];

const EXPERIENCE = [
  {
    id: 'suku', company: 'Suku', role: 'Senior Frontend Engineer', dates: 'Feb 2025 - Nov 2026',
    products: [
      { name: 'SukuPay', description: 'International remittances, my most recent work. Full frontend rebrand.', facts: ['5 variants', 'Guatemala', 'Colombia', 'Mexico'] },
      { name: 'Suku Web3', description: 'Suku Wallet, a Chrome extension with social login, and Suku Staking.', facts: ['80,000+ users', 'Rated 4.9/5', 'On-chain staking'] },
    ],
  },
  {
    id: 'ringo', company: 'Ringo', role: 'Co-founder, Senior Frontend Engineer', dates: 'Mar 2025 - Nov 2026',
    description: "Prediction markets on X and Kick, incubated by Suku. I was the team's only frontend engineer.",
    facts: ['USD 42k+ settled', '10,500+ fills', '900+ traders'],
  },
  {
    id: 'intellex', company: 'Intellex AI Protocol', role: 'Frontend Engineer', dates: 'Feb 2024 - Feb 2025',
    description: 'AI agents and blockchain. Owned the entire frontend across several web applications.',
    facts: ['Real-time chat', 'AI agents that take actions', 'Wallet connection'],
  },
  {
    id: 'inmind', company: 'inMind Software', role: 'Frontend Engineer', dates: 'Apr 2023 - Mar 2024',
    description: 'Software agency building web and blockchain products for clients in the United States.',
    facts: ['Trilogy Power Pools', 'FX1 website', 'FX1 staking'],
  },
  {
    id: 'contaduria', company: 'Contaduría General de la Provincia de Buenos Aires', role: 'PL/SQL Support', dates: 'Aug 2021 - May 2023',
    description: 'Support for SIGAF, the financial management system of Buenos Aires Province.',
    facts: ['PL/SQL', 'Public sector'],
  },
  {
    id: 'freelance', company: 'Freelance', role: 'Frontend Developer', dates: 'From 2020',
    description: 'A wide range of projects: websites, online stores, dashboards and Web3 apps for all kinds of clients.',
    facts: [],
  },
];

const STACK = [
  ['Frontend', [['siReact', 'React'], ['siReact', 'React Native'], ['siNextdotjs', 'Next.js'], ['siTypescript', 'TypeScript'], ['siVite', 'Vite']]],
  ['Interface', [['siTailwindcss', 'Tailwind'], ['siStorybook', 'Storybook'], ['siGsap', 'GSAP'], ['siFramer', 'Motion'], ['siThreedotjs', 'Three.js']]],
  ['Backend', [['siNodedotjs', 'Node.js'], ['siSupabase', 'Supabase'], ['siPostgresql', 'PostgreSQL'], ['siGraphql', 'GraphQL']]],
  ['Web3', [['siWagmi', 'wagmi'], ['siEthers', 'ethers.js']]],
];

const HISTORY = [
  ['2025-09', 'Ringo goes live in production'],
  ['2025-03', 'Co-founded Ringo'],
  ['2025-02', 'Joined Suku as Senior Frontend Engineer'],
  ['2024-02', 'Joined Intellex AI Protocol'],
  ['2023-04', 'Joined inMind Software'],
  ['2022', 'Co-founded CryptoCup for the Qatar World Cup'],
  ['2020', 'First freelance projects'],
];

const FONT_FILES = {
  'mona-regular.woff2': 'mona-sans/files/mona-sans-latin-400-normal.woff2',
  'mona-semibold.woff2': 'mona-sans/files/mona-sans-latin-600-normal.woff2',
  'monaspace-neon.woff2': 'monaspace-neon/files/monaspace-neon-latin-400-normal.woff2',
};
const CHARSET = `${Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('')}·í`;
fs.mkdirSync(path.join(ASSETS, 'fonts'), { recursive: true });
for (const [out, source] of Object.entries(FONT_FILES)) {
  const font = fs.readFileSync(path.join(ROOT, 'node_modules/@fontsource', source));
  fs.writeFileSync(path.join(ASSETS, 'fonts', out), await subsetFont(font, CHARSET, { targetFormat: 'woff2' }));
}

// Color portrait (transparent cutout) with opened shadows and a calmer red cast, over a dark studio backdrop.
async function portrait() {
  const [size, zoomed] = [400, 432];
  const { data, info } = await sharp(path.join(ASSETS, 'photo.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const balance = [0.97, 1.03, 1.03];
  for (let i = 0; i < data.length; i += 4) {
    for (let c = 0; c < 3; c++) data[i + c] = Math.min(255, (data[i + c] / 255) ** (1 / 1.18) * 255 * balance[c]);
  }
  const toned = await sharp(data, { raw: info }).modulate({ saturation: 0.82 }).png().toBuffer();
  const person = await sharp(toned).resize(zoomed, zoomed).extract({ left: 16, top: 11, width: size, height: size }).png().toBuffer();
  const backdrop = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><radialGradient id="b" cx=".5" cy=".38" r=".78"><stop stop-color="#4a5059"/><stop offset="1" stop-color="#14171c"/></radialGradient><rect width="100%" height="100%" fill="url(#b)"/></svg>`);
  return (await sharp(backdrop).composite([{ input: person }]).jpeg({ quality: 90 }).toBuffer()).toString('base64');
}
const photo = await portrait();

function typing(t, x, y) {
  const size = 21;
  const advance = size * 0.62;
  const caretSteps = [];
  let clock = 0.8;
  const lines = TRAITS.map((trait) => {
    const steps = [];
    for (let n = 1; n <= trait.length; n++) steps.push([(clock += 0.06), n]);
    clock += 2;
    for (let n = trait.length - 1; n >= 0; n--) steps.push([(clock += 0.025), n]);
    clock += 0.35;
    caretSteps.push(...steps);
    return { trait, steps };
  });
  const animate = (attribute, steps, toValue) => {
    const all = [[0, 0], ...steps];
    return `<animate attributeName="${attribute}" dur="${clock.toFixed(2)}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${all.map(([s]) => (s / clock).toFixed(5)).join(';')}" values="${all.map(([, n]) => toValue(n).toFixed(1)).join(';')}"/>`;
  };
  const text = (value) => `<text class="trait" x="${x}" y="${y}" textLength="${(value.length * advance).toFixed(1)}">${escapeXml(value)}</text>`;
  return `<g class="motion">${lines.map(({ trait, steps }, i) => `<clipPath id="c${i}"><rect x="${x}" y="${y - 24}" width="0" height="34">${animate('width', steps, (n) => n * advance)}</rect></clipPath><g clip-path="url(#c${i})">${text(trait)}</g>`).join('')}
<rect class="caret" x="${x}" y="${y - 18}" width="10" height="23" rx="1.5" fill="${t.green}">${animate('x', caretSteps, (n) => x + n * advance + 2)}</rect></g>
<g class="still">${text(TRAITS[0])}</g>`;
}

function hero(t) {
  const [width, height] = [840, 300];
  return svg(t, {
    width, height, fonts: [400, 600, 'mono'], title: `${NAME}. ${TRAITS.join(', ')}. ${TAGLINE}`,
    css: `.name{font:600 52px ${SANS};letter-spacing:-1.8px;fill:${t.text}}.tag{font:400 16px ${SANS};fill:${t.muted}}
.trait{font:400 21px ${MONO};white-space:pre;fill:${t.text}}.prompt{font:400 21px ${MONO};fill:${t.green}}
.in{animation:in .7s cubic-bezier(.2,.7,.2,1) both}@keyframes in{from{opacity:0;transform:translateY(8px)}}
.halo{animation:halo 7s ease-in-out infinite}@keyframes halo{50%{opacity:.55}}
.caret{animation:caret 1.1s steps(1) infinite}@keyframes caret{50%{opacity:0}}`,
    defs: `<clipPath id="photo"><rect x="40" y="58" width="184" height="184" rx="18"/></clipPath>
<radialGradient id="halo"><stop stop-color="${t.light}" stop-opacity=".2"/><stop offset="1" stop-color="${t.light}" stop-opacity="0"/></radialGradient>`,
    body: `${card(t, 0, 0, width, height, { beams: { x: 792, y: 48 } })}
<g clip-path="url(#panel)"><circle class="halo" cx="132" cy="150" r="180" fill="url(#halo)"/></g>
<g class="in"><image href="data:image/jpeg;base64,${photo}" x="40" y="58" width="184" height="184" clip-path="url(#photo)"/><rect x="40.5" y="58.5" width="183" height="183" rx="17.5" fill="none" stroke="url(#rim)"/></g>
<text class="name in" style="animation-delay:.12s" x="261" y="128">${NAME}</text>
<text class="prompt" x="264" y="177">&gt;</text>${typing(t, 290, 177)}
<text class="tag in" style="animation-delay:.3s" x="264" y="221">${TAGLINE}</text>`,
  });
}

function linkedinButton(t) {
  return svg(t, {
    width: 154, height: 40, title: 'LinkedIn', fonts: [600], css: `.l{font:600 14px ${SANS};fill:${t.text}}`,
    body: `${glass(t, 0, 0, 154, 40)}<rect x="18" y="12" width="16" height="16" rx="3" fill="${t.text}"/><text x="26" y="24.4" text-anchor="middle" style="font:600 12px ${SANS};fill:${t.bg}">in</text><text class="l" x="44" y="25">LinkedIn</text>${arrow(126, 16, t.muted)}`,
  });
}

// One company in the work history. Rows stack without gaps, so the branch line runs through all of them.
const PRODUCT_ROW = 84;

function pills(t, facts, startX, y) {
  let x = startX;
  return facts.map((fact) => {
    const w = [...fact].reduce((sum, c) => sum + (/[ .,/1il]/.test(c) ? 4.6 : 7.8), 21);
    const pill = `${glass(t, x, y, w, 29)}<text class="f" x="${(x + w / 2).toFixed(1)}" y="${y + 19}" text-anchor="middle">${escapeXml(fact)}</text>`;
    x += w + 8;
    return pill;
  }).join('');
}

// A company with several products lists each one under its own divider.
function productRows(t, products) {
  return products.map(({ name, description, facts }, i) => {
    const y = 58 + i * PRODUCT_ROW;
    return `<path d="M72 ${y}.5H812" stroke="${t.border}"/><text class="p" x="72" y="${y + 29}">${escapeXml(name)}</text><text class="d" x="182" y="${y + 29}">${escapeXml(description)}</text>${pills(t, facts, 182, y + 43)}`;
  }).join('');
}

function experienceRow(t, { company, role, dates, description = '', facts = [], products = [] }, index) {
  const [width, node] = [840, 40];
  const height = products.length ? 74 + products.length * PRODUCT_ROW : facts.length ? 142 : 106;
  const isFirst = index === 0;
  const isLast = index === EXPERIENCE.length - 1;
  const content = products.length ? productRows(t, products) : `<text class="d" x="72" y="66">${escapeXml(description)}</text>${pills(t, facts, 72, 82)}`;
  const summary = products.length ? products.map((product) => `${product.name}: ${product.description} ${product.facts.join(', ')}.`).join(' ') : `${description} ${facts.join(', ')}`.trim();
  return svg(t, {
    width, height, title: `${company}, ${role}, ${dates}. ${summary}`, fonts: [400, 600],
    css: `.h{font:600 19px ${SANS};fill:${t.text}}.r{font:400 14px ${SANS};fill:${t.muted}}.d{font:400 15px ${SANS};fill:${t.muted}}.f{font:600 13px ${SANS};fill:${t.text}}.p{font:600 15px ${SANS};fill:${t.text}}`,
    body: `<path d="M14 ${isFirst ? node : 0}V${isLast ? node : height}" stroke="${t.muted}" stroke-opacity=".45" stroke-width="1.5"/><path d="M14 ${node}H44" stroke="${t.muted}" stroke-opacity=".45" stroke-width="1.5"/>
<circle cx="14" cy="${node}" r="6.5" fill="${t.bg}" stroke="${t.text}" stroke-width="2"/>
${card(t, 44, 0, width - 44, height - 14, { seed: index + 2, delay: index * 0.45 })}
<text x="72" y="38"><tspan class="h">${escapeXml(company)}</tspan><tspan class="r" dx="10">${escapeXml(role)}</tspan></text><text class="r" x="812" y="38" text-anchor="end">${dates}</text>
${content}`,
  });
}

function stack(t) {
  const [width, row, chip] = [840, 52, 128];
  const height = STACK.length * row + 24;
  const rows = STACK.map(([group, items], r) => {
    const y = 16 + r * row;
    const chips = items.map(([key, label], i) => {
      const x = 134 + i * (chip + 8.5);
      return `${glass(t, x, y + 3, chip, 38, 12)}<path transform="translate(${x + 12} ${y + 14}) scale(.6667)" d="${icons[key].path}" fill="${t.text}"/><text class="c" x="${x + 35}" y="${y + 27}">${label}</text>`;
    }).join('');
    return `<text class="g" x="32" y="${y + 27}">${group}</text>${chips}`;
  }).join('');
  return svg(t, {
    width, height, fonts: [400, 600],
    title: STACK.map(([group, items]) => `${group}: ${items.map(([, label]) => label).join(', ')}`).join('. '),
    css: `.g{font:600 15px ${SANS};fill:${t.text}}.c{font:400 14px ${SANS};fill:${t.text}}`,
    body: card(t, 0, 0, width, height, { seed: 7, delay: 0.8 }) + rows,
  });
}

// Terminal window: dark on both GitHub themes.
function changelog(t) {
  const [width, size, line, top] = [840, 15, 33, 108];
  const height = top + HISTORY.length * line + 44;
  const advance = size * 0.62;
  const text = (cls, x, y, value) => `<text class="${cls}" x="${x}" y="${y}" textLength="${(value.length * advance).toFixed(1)}">${escapeXml(value)}</text>`;
  const rows = HISTORY.map(([date, message], i) => {
    const y = top + i * line;
    return `<g class="line" style="animation-delay:${(0.5 + i * 0.18).toFixed(2)}s"><circle cx="38" cy="${y - 5}" r="3.5" fill="${t.bg}" stroke="${t.muted}" stroke-width="1.5"/>${text('a', 58, y, date)}${text('b', 146, y, message)}</g>`;
  }).join('');
  const last = top + HISTORY.length * line;
  return svg(t, {
    width, height, fonts: ['mono'], title: HISTORY.map((entry) => entry.join(', ')).join('. '),
    css: `.a,.b{font:400 ${size}px ${MONO};white-space:pre}.a{fill:${t.muted}}.b{fill:${t.text}}
.line{animation:line .4s ease-out both}@keyframes line{from{opacity:0;transform:translateX(-8px)}}
.caret{animation:caret 1.1s steps(1) infinite}@keyframes caret{50%{opacity:0}}`,
    body: `${card(t, 0, 0, width, height, { seed: 11, delay: 1.6 })}
<path d="M1 40.5H839" stroke="${t.border}"/><g fill="${t.border}"><circle cx="24" cy="21" r="5.5"/><circle cx="42" cy="21" r="5.5"/><circle cx="60" cy="21" r="5.5"/></g>
${text('a', 32, 72, '$')}${text('b', 50, 72, 'git log --oneline')}
<path d="M38 ${top - 5}V${top + (HISTORY.length - 1) * line - 5}" stroke="${t.border}" stroke-width="1.5"/>${rows}
${text('a', 32, last + 10, '$')}<rect class="caret" x="50" y="${last - 4}" width="8" height="17" fill="${t.text}"/>`,
  });
}

write(path.join(ASSETS, 'changelog.svg'), changelog(THEMES[0]));
for (const t of THEMES) {
  write(path.join(ASSETS, `hero-${t.name}.svg`), hero(t));
  write(path.join(ASSETS, `stack-${t.name}.svg`), stack(t));
  write(path.join(ASSETS, `linkedin-${t.name}.svg`), linkedinButton(t));
  EXPERIENCE.forEach((job, i) => write(path.join(ASSETS, `job-${job.id}-${t.name}.svg`), experienceRow(t, job, i)));
}
