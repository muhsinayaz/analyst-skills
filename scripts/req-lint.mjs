#!/usr/bin/env node
// Flags words that make a requirement impossible to test: "fast", "user-friendly", "etc.", "and/or".
//
// Two ways to run it:
//   node scripts/req-lint.mjs docs/requirements.md ...   (command line, exit code 1 when something is found)
//   as a Claude Code PostToolUse hook                     (reads the hook event from stdin)
//
// A line is skipped when it contains "req-lint-ignore". Code blocks are skipped.

import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Each rule: a pattern, why it is a problem, and what to write instead. */
export const RULES = [
  { id: 'vague-speed', unlessNumber: true, re: /\b(fast|quick(ly)?|slow|responsive|real[- ]time|instant(ly)?|as soon as possible|asap)\b/i, why: 'Speed with no number cannot be tested.', fix: 'Give a limit: "within 2 seconds for 95% of requests".' },
  { id: 'vague-quality', re: /\b(user[- ]friendly|eas(y|ily)( to use)?|intuitive|seamless(ly)?|robust|flexible|efficient(ly)?|optimi[sz]ed|enhanced)\b/i, why: 'A quality word with no measure. Two readers will test it differently.', fix: 'Name the observable behaviour, or the measure and its target.' },
  { id: 'vague-amount', unlessNumber: true, re: /\b(some|several|many|few|a lot of|large|small|minimal|sufficient|adequate|enough|reasonable)\b/i, why: 'An amount with no number.', fix: 'Give the number or the range.' },
  { id: 'open-list', re: /(\betc\.?|\band so on\b|\bsuch as\b|\bincluding but not limited to\b|\.\.\.(?!\w))/i, why: 'An open list. The tester cannot know when the list is complete.', fix: 'List every item, or point to the list that is the source.' },
  { id: 'and-or', re: /\band\/or\b/i, why: '"and/or" hides two different rules.', fix: 'Write the "and" case and the "or" case as separate statements.' },
  { id: 'escape-clause', re: /\b(if possible|where possible|if needed|somehow|as (needed|required|appropriate)|when necessary|if necessary|where applicable|as applicable|appropriate(ly)?|normally|usually|generally|typically|ideally)\b/i, why: 'An escape clause. It lets any outcome pass.', fix: 'State the condition under which the rule applies, and what happens otherwise.' },
  { id: 'weak-verb', re: /\b(support(s|ed)?|handle(s|d)?|manage(s|d)?|deal(s)? with|process(es|ed)?) (the |all |any )?\w+/i, why: 'A verb that does not say what the system does.', fix: 'Say what the user sees or what changes: "shows", "saves", "rejects with message X".', severity: 'info' },
  { id: 'placeholder', re: /\b(TBD|TBC|TODO|to be (defined|decided|confirmed)|xxx)\b/i, why: 'An open placeholder.', fix: 'Resolve it before the requirement is signed off, or mark it [TO CONFIRM] with an owner.' },
  // Turkish
  { id: 'tr-vague', re: /(?<![\p{L}])(hızlı|hızlıca|kolay|kolayca|kullanıcı dostu|sezgisel|esnek|verimli|yeterli|makul|bazı|birkaç|gerekirse|mümkünse|mümkün olduğunca|genellikle|normalde|vb\.|vs\.)(?![\p{L}])/iu, why: 'Ölçüsü olmayan ya da açık uçlu ifade; test edilemez.', fix: 'Sayı, koşul ya da tam liste yazın.' },
];

/** Lint text. Returns findings with 1-based line numbers. */
export function lint(text, rules = RULES) {
  const findings = [];
  let inFence = false;
  text.split(/\r?\n/).forEach((line, index) => {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      return;
    }
    if (inFence || line.includes('req-lint-ignore')) return;
    // Inline code and link targets are not prose.
    const prose = line.replace(/`[^`]*`/g, '').replace(/\]\([^)]*\)/g, ']');
    // Ids such as AC-12 and list numbers are not measures, so they do not make a vague word testable.
    const hasNumber = /\d/.test(prose.replace(/\b[A-Z][A-Z0-9]*-\d+\b/g, '').replace(/^\s*\d+[.)]\s/, ''));
    for (const rule of rules) {
      if (rule.unlessNumber && hasNumber) continue;
      const m = rule.re.exec(prose);
      if (m) findings.push({ line: index + 1, rule: rule.id, match: m[0], why: rule.why, fix: rule.fix, severity: rule.severity ?? 'warning' });
    }
  });
  return findings;
}

/** Which files the hook checks: Markdown or text whose path suggests requirements, stories or acceptance criteria. */
export function isRequirementFile(path) {
  if (!/\.(md|markdown|txt)$/i.test(path)) return false;
  if (/(^|[\\/])(README|CHANGELOG|LICENSE|SKILL)\.md$/i.test(path)) return false;
  return /(requirement|spec|stor(y|ies)|criteria|acceptance|uat|brd|frd|gereksinim|kriter|analiz)/i.test(path);
}

export function format(findings, file) {
  return findings
    .map((f) => `${file}:${f.line}  "${f.match}"  ${f.why} ${f.fix}${f.severity === 'info' ? ' (info)' : ''}`)
    .join('\n');
}

async function readStdin() {
  let data = '';
  for await (const chunk of process.stdin) data += chunk;
  return data;
}

async function main() {
  const files = process.argv.slice(2);

  if (files.length > 0) {
    let total = 0;
    for (const file of files) {
      const findings = lint(readFileSync(file, 'utf8'));
      total += findings.filter((f) => f.severity !== 'info').length;
      if (findings.length) console.log(format(findings, file));
    }
    if (total === 0) console.log('req-lint: no untestable wording found.');
    process.exitCode = total > 0 ? 1 : 0;
    return;
  }

  // Hook mode: the event arrives as JSON on stdin.
  const event = JSON.parse((await readStdin()) || '{}');
  const path = event.tool_input?.file_path ?? event.tool_input?.path;
  if (!path || !isRequirementFile(path)) return;
  let text;
  try {
    text = readFileSync(path, 'utf8');
  } catch {
    return;
  }
  const findings = lint(text).filter((f) => f.severity !== 'info');
  if (findings.length === 0) return;
  // Exit code 2 sends stderr back to Claude, which then fixes the wording or explains why it stays.
  process.stderr.write(
    `req-lint found wording in ${basename(path)} that cannot be tested. Rewrite these lines, or keep a line on purpose by adding "req-lint-ignore" to it:\n${format(findings.slice(0, 20), path)}` +
      (findings.length > 20 ? `\n...and ${findings.length - 20} more.` : '') +
      '\n',
  );
  process.exitCode = 2;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((error) => {
    process.stderr.write(`req-lint: ${error.message}\n`);
    process.exitCode = 0; // never block the session because the linter itself failed
  });
}
