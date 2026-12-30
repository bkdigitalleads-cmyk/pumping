// Checks on how the screens are wired (read as text, since they need React Native to run).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('amount boxes: typing replaces the old number, and Save keeps a number still being typed', () => {
  const list = read('src/ui/List.tsx');
  // The box opens empty with the old number in gray, so 25 then 32 is 32 and not 2532.
  assert.match(list, /before\.current = value\.replace\('½', '\.5'\);\s*setTyping\(''\);/);
  assert.match(list, /placeholder=\{before\.current\}/);
  assert.doesNotMatch(list, /selectTextOnFocus/);
  // With `live` every keystroke counts at once; clearing the box puts the old number back.
  assert.match(list, /if \(live\) onTyped\?\.\(text\.trim\(\) === '' \? before\.current : text\);/);
  // The session and bag forms have a Save that can be tapped with the keyboard up, so their boxes are live.
  for (const f of ['src/screens/Session.tsx', 'src/screens/Bag.tsx']) assert.match(read(f), /\n\s+live\n/, f);
});

test('editing a saved session: the note goes under the top bar heading, not to the very end', () => {
  const s = read('src/screens/Session.tsx');
  assert.match(s, /mode === 'edit' \? scrollRef\.current\?\.scrollTo\(\{ y: noteY\.current, animated: true \}\) : scrollRef\.current\?\.scrollToEnd\(\{ animated: true \}\)/);
});

test('past and saved sessions: opening an amount box brings "How much" up above the keyboard and the save bar', () => {
  const list = read('src/ui/List.tsx');
  assert.match(list, /setTyping\(''\);\s*onOpen\?\.\(\);/);
  const s = read('src/screens/Session.tsx');
  assert.match(s, /<View onLayout=\{\(e\) => \(amountY\.current = e\.nativeEvent\.layout\.y\)\} \/>\s*<Section theme=\{theme\} title="How much"/);
  assert.match(s, /onOpen=\{\(\) => setTimeout\(\(\) => scrollRef\.current\?\.scrollTo\(\{ y: amountY\.current, animated: true \}\), 350\)\}/);
});

test('trial wait: the App Store answer about a free trial has a time limit on both screens that ask', () => {
  const trial = read('src/trial.ts');
  assert.match(trial, /const TRIAL_WAIT_MS = 5000;/);
  assert.match(trial, /export function withTrialWait<T>\(answer: Promise<T>, none: T\): Promise<T> \{\s*return Promise\.race\(/);
  assert.match(read('src/screens/Welcome.tsx'), /return withTrialWait\(offerPromise, null\);/);
  assert.match(read('src/screens/Paywall.tsx'), /setTrialEligible\(await withTrialWait\(getTrialEligibleIds\([^;]*\), new Set<string>\(\)\)\);/);
});
