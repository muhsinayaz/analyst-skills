import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { isRequirementFile, lint } from '../scripts/req-lint.mjs';

const script = fileURLToPath(new URL('../scripts/req-lint.mjs', import.meta.url));
const rules = (text) => lint(text).map((f) => f.rule);

test('flags untestable wording', () => {
  assert.deepEqual(rules('The page loads fast.'), ['vague-speed']);
  assert.deepEqual(rules('Approve and/or reject.'), ['and-or']);
  assert.deepEqual(rules('Fields: name, date etc.'), ['open-list']);
  assert.deepEqual(rules('Notify the user if possible.'), ['escape-clause']);
  assert.deepEqual(rules('Retention period is TBD.'), ['placeholder']);
  assert.deepEqual(rules('The form must be user-friendly.'), ['vague-quality']);
});

test('numbers make speed and amount words testable', () => {
  assert.deepEqual(rules('The page loads fast: within 2 seconds.'), []);
  assert.deepEqual(rules('Show a small preview, 120 px wide.'), []);
  assert.deepEqual(rules('Cost must be at most 10,000.'), []);
});

test('Turkish wording', () => {
  assert.deepEqual(rules('Ekran hızlı açılmalı.'), ['tr-vague']);
  assert.deepEqual(rules('Gerekirse yönetici onaylar.'), ['tr-vague']);
  assert.deepEqual(rules('Hızlandırma yok.'), []);
});

test('skips code, inline code, link targets and ignored lines', () => {
  const text = ['```', 'fast etc.', '```', 'Run `fast-mode` now.', 'See [docs](https://x/etc.html).', 'Easy wins. req-lint-ignore'].join('\n');
  assert.deepEqual(lint(text), []);
});

test('weak verbs are info only', () => {
  const [f] = lint('The system handles the payment.');
  assert.equal(f.severity, 'info');
});

test('which files the hook checks', () => {
  assert.ok(isRequirementFile('docs/requirements/login.md'));
  assert.ok(isRequirementFile('stories/checkout.md'));
  assert.ok(isRequirementFile('analiz/gereksinimler.md'));
  assert.ok(!isRequirementFile('src/app.ts'));
  assert.ok(!isRequirementFile('notes/today.md'));
  assert.ok(!isRequirementFile('requirements/README.md'));
});

function runHook(event) {
  return spawnSync(process.execPath, [script], { input: JSON.stringify(event), encoding: 'utf8' });
}

test('hook: exit 2 with findings on stderr for a requirement file', () => {
  const dir = mkdtempSync(join(tmpdir(), 'req-lint-'));
  const file = join(dir, 'acceptance-criteria.md');
  writeFileSync(file, '- **AC-1** Search is fast.\n- **AC-2** Results load within 2 seconds.\n');
  const r = runHook({ hook_event_name: 'PostToolUse', tool_name: 'Write', tool_input: { file_path: file } });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /acceptance-criteria\.md:1 {2}"fast"/);
  assert.doesNotMatch(r.stderr, /:2 /);
});

test('hook: silent for other files and clean files', () => {
  const dir = mkdtempSync(join(tmpdir(), 'req-lint-'));
  const code = join(dir, 'app.md');
  writeFileSync(code, 'fast etc.');
  assert.equal(runHook({ tool_input: { file_path: code } }).status, 0);
  const clean = join(dir, 'spec.md');
  writeFileSync(clean, '- **AC-1** Results load within 2 seconds.');
  const r = runHook({ tool_input: { file_path: clean } });
  assert.equal(r.status, 0);
  assert.equal(r.stderr, '');
});

test('command line: exit 1 when something is found', () => {
  const dir = mkdtempSync(join(tmpdir(), 'req-lint-'));
  const file = join(dir, 'x.md');
  writeFileSync(file, 'Approve and/or reject.');
  const r = spawnSync(process.execPath, [script, file], { encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /and\/or/);
});
