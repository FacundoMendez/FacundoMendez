// Activity image from live GitHub data: every year since the account was created.
// Uses the GitHub CLI, already signed in locally and in GitHub Actions.
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT, THEMES, SANS, svg, card, write } from './lib/svg.mjs';

const LOGIN = 'FacundoMendez';
const FIRST_YEAR = 2021;
const OUT = path.resolve(ROOT, process.argv[2] ?? 'dist');

const currentYear = new Date().getUTCFullYear();
const yearNumbers = Array.from({ length: currentYear - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i);
const query = `query($login:String!){user(login:$login){${yearNumbers.map((year) => `y${year}:contributionsCollection(from:"${year}-01-01T00:00:00Z",to:"${year}-12-31T23:59:59Z"){contributionCalendar{totalContributions weeks{contributionDays{contributionCount weekday}}}}`).join(' ')}}}`;
const response = JSON.parse(execFileSync('gh', ['api', 'graphql', '-f', `query=${query}`, '-f', `login=${LOGIN}`], { encoding: 'utf8' }));

const years = yearNumbers.map((year) => {
  const { totalContributions: total, weeks } = response.data.user[`y${year}`].contributionCalendar;
  const counts = weeks.flatMap((week) => week.contributionDays.map((day) => day.contributionCount));
  const active = counts.filter(Boolean).sort((a, b) => a - b);
  // Like GitHub, shades are relative to each year. Heights share one scale across all years.
  const limits = [0.25, 0.5, 0.75].map((q) => active[Math.floor((active.length - 1) * q)] ?? 1);
  const level = (count) => (count === 0 ? 0 : 1 + limits.filter((limit) => count > limit).length);
  return { year, total, weeks, level, activeDays: active.length, busiest: active.at(-1) ?? 0 };
});

const number = (value) => value.toLocaleString('en-US');
const total = years.reduce((sum, year) => sum + year.total, 0);
const activeDays = years.reduce((sum, year) => sum + year.activeDays, 0);
const busiestDay = Math.max(...years.map((year) => year.busiest));
const updated = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const shade = (hex, factor) => `#${hex.slice(1).match(/../g).map((c) => Math.round(parseInt(c, 16) * factor).toString(16).padStart(2, '0')).join('')}`;

// Isometric city: one block of streets per year, oldest at the back.
const WEEK = [8.2, 3.3];
const DAY = [-5, 3.5];
const DAYS_PER_YEAR = 8.4;
const TILE = 0.86;
const MAX_HEIGHT = 92;

function city(t, originX, originY) {
  const [wx, wy, dx, dy] = [WEEK[0] * TILE, WEEK[1] * TILE, DAY[0] * TILE, DAY[1] * TILE];
  const [left, right] = t.name === 'light' ? [0.86, 0.72] : [0.72, 0.5];
  const n = (value) => +value.toFixed(1);
  return years.map(({ year, total: yearTotal, weeks, level }, i) => {
    const offset = i * DAYS_PER_YEAR;
    const at = (w, d) => [originX + w * WEEK[0] + (offset + d) * DAY[0], originY + w * WEEK[1] + (offset + d) * DAY[1]];
    let ground = '';
    const blocks = weeks.map((week, w) => week.contributionDays.map(({ contributionCount: count, weekday }) => {
      const [x, y] = at(w, weekday);
      const h = count ? 2.5 + Math.sqrt(count / busiestDay) * MAX_HEIGHT : 0;
      const top = `M${n(x)} ${n(y - h)}l${n(wx)} ${n(wy)} ${n(dx)} ${n(dy)} ${n(-wx)} ${n(-wy)}z`;
      if (!count) {
        ground += top;
        return '';
      }
      const color = t.ramp[level(count)];
      return `<path fill="${shade(color, left)}" d="M${n(x + dx)} ${n(y + dy - h)}l${n(wx)} ${n(wy)}v${n(h)}l${n(-wx)} ${n(-wy)}z"/><path fill="${shade(color, right)}" d="M${n(x + wx)} ${n(y + wy - h)}l${n(dx)} ${n(dy)}v${n(h)}l${n(-dx)} ${n(-dy)}z"/><path fill="${color}" d="${top}"/>`;
    }).join('')).join('');
    const [labelX, labelY] = at(weeks.length, 3.5);
    return `<path fill="${t.ramp[0]}" d="${ground}"/><g class="rise" style="animation-delay:${(0.2 + i * 0.22).toFixed(2)}s">${blocks}</g>
<text x="${n(labelX + 10)}" y="${n(labelY + 6)}"><tspan class="y">${year}</tspan><tspan class="l" dx="8">${number(yearTotal)}</tspan></text>`;
  }).join('\n');
}

function activity(t) {
  const depth = years.length * DAYS_PER_YEAR;
  const originX = 32 - depth * DAY[0];
  const originY = 128;
  const width = 840;
  const height = Math.ceil(originY + 53 * WEEK[1] + depth * DAY[1] + 36);
  const metric = (x, value, label) => `<text class="v" x="${x}" y="${height - 88}">${value}</text><text class="l" x="${x}" y="${height - 66}">${label}</text>`;
  const legend = t.ramp.map((color, i) => `<rect x="${686 + i * 16}" y="${height - 39}" width="12" height="12" rx="2.5" fill="${color}" stroke="${t.cellEdge}"/>`).join('');
  return svg(t, {
    width, height, fonts: [400, 600],
    title: `${number(total)} contributions since ${FIRST_YEAR}: ${years.map((year) => `${number(year.total)} in ${year.year}`).join(', ')}.`,
    css: `.t{font:600 34px ${SANS};letter-spacing:-.8px;fill:${t.text}}.v{font:600 26px ${SANS};letter-spacing:-.5px;fill:${t.text}}.l{font:400 14px ${SANS};fill:${t.muted}}.y{font:600 15px ${SANS};fill:${t.text}}
.rise{animation:rise .8s cubic-bezier(.2,.8,.3,1) both}@keyframes rise{from{opacity:0;transform:translateY(-22px)}}`,
    body: `${card(t, 0, 0, width, height, { seed: 4, delay: 1.2 })}
<text class="t" x="32" y="58">${number(total)}</text><text class="l" x="32" y="82">contributions since ${FIRST_YEAR}</text>
${city(t, originX, originY)}
${metric(32, number(activeDays), 'Active days')}${metric(142, number(busiestDay), 'Busiest day')}
<text class="l" x="32" y="${height - 28}">Updated ${updated}</text><text class="l" x="677" y="${height - 28}" text-anchor="end">Less</text>${legend}<text class="l" x="808" y="${height - 28}" text-anchor="end">More</text>`,
  });
}

for (const t of THEMES) write(path.join(OUT, `activity-${t.name}.svg`), activity(t));
console.log({ total, activeDays, busiestDay, years: Object.fromEntries(years.map((year) => [year.year, year.total])) });
