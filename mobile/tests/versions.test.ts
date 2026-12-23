import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const json = (p: string) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const nums = (v: string) => v.split('-')[0].split('.').map(Number);
/** The forms Expo uses: 1.2.3, ~1.2.3 (same 1.2) and ^1.2.3 (same 1). */
const fits = (have: string, want: string) => {
  const [a, b] = [nums(have), nums(want.replace(/^[~^]/, ''))];
  const same = want[0] === '^' ? 1 : want[0] === '~' ? 2 : 3;
  const rest = a.map((x, i) => x - b[i]).find((d) => d !== 0) ?? 0;
  return a.slice(0, same).every((x, i) => x === b[i]) && rest >= 0;
};

test('native libraries have the version this Expo release was built with', () => {
  // A newer one installs without a word and then breaks the iPhone build half an hour later.
  const want = json('node_modules/expo/bundledNativeModules.json') as Record<string, string>;
  const bad: string[] = [];
  for (const [path, p] of Object.entries(json('package-lock.json').packages) as [string, { version?: string }][]) {
    const name = path.replace(/^.*node_modules\//, '');
    if (want[name] && p.version && /^[~^]?\d/.test(want[name]) && !fits(p.version, want[name])) bad.push(`${name} ${p.version}, expected ${want[name]}`);
  }
  assert.deepEqual(bad, []);
});
