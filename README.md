# analyst-skills

[![CI](https://github.com/muhsinayaz/analyst-skills/actions/workflows/ci.yml/badge.svg)](https://github.com/muhsinayaz/analyst-skills/actions/workflows/ci.yml)

A Claude Code plugin for business analysts. Three skills for the parts of the job where an AI assistant helps most
and goes wrong most quietly, and a hook that catches untestable wording while the requirement is being written.

| Part | What it does |
|---|---|
| `acceptance-criteria` skill | Turns a story or workshop notes into testable criteria with ids, boundaries and negative paths, and lists open questions instead of guessing |
| `requirement-review` skill | Reviews a requirement document against a checklist and reports findings by severity, each with the exact text and a rewrite |
| `test-cases` skill | Derives test cases or UAT scenarios with boundary values and roles, traced to criterion ids, as a table for Excel |
| `req-lint` hook | After Claude writes or edits a requirement file, flags words such as "fast", "user-friendly", "etc." and "and/or", and Claude fixes them |

## Why

An assistant that writes requirements fluently is also good at writing requirements that read well and cannot be
tested: "the page should load quickly", "the manager approves and/or rejects", "fields such as name, date etc.".
A tester finds these weeks later. The skills set the rules up front (one behaviour per criterion, exact boundaries,
no invented values, `[TO CONFIRM]` for what the input does not say), and the hook checks the result every time a
file is written.

## Install

In Claude Code:

```text
/plugin marketplace add muhsinayaz/analyst-skills
/plugin install analyst-skills@muhsinayaz
```

The hook needs Node.js 18 or later on the machine.

## Use

Ask in your own words; the skills load when the request matches. You can also call them directly:

```text
/analyst-skills:acceptance-criteria  Write criteria from docs/notes/expense-workshop.md, prefix EXP
/analyst-skills:requirement-review   Review docs/requirements/expenses.md
/analyst-skills:test-cases           UAT scenarios for docs/requirements/expenses.md as a TSV file
```

The [`examples/training-request`](examples/training-request) folder shows the whole chain on one small feature:

| File | Step |
|---|---|
| [`notes.md`](examples/training-request/notes.md) | Raw workshop notes, vague on purpose |
| [`review.md`](examples/training-request/review.md) | What `requirement-review` reports on them |
| [`acceptance-criteria.md`](examples/training-request/acceptance-criteria.md) | The criteria after `acceptance-criteria` and a person's check |
| [`test-cases.tsv`](examples/training-request/test-cases.tsv) | UAT scenarios from `test-cases`, ready to paste into a sheet |

## The req-lint hook

The hook runs after every `Write` or `Edit`. It only looks at Markdown and text files whose path suggests
requirements (`requirement`, `spec`, `story`, `criteria`, `acceptance`, `uat`, `brd`, `frd`, and the Turkish
`gereksinim`, `kriter`, `analiz`). For any other file it does nothing.

When it finds a problem it returns the lines to Claude, which rewrites them or explains why a line stays:

```text
req-lint found wording in acceptance-criteria.md that cannot be tested. Rewrite these lines, or keep a line on
purpose by adding "req-lint-ignore" to it:
acceptance-criteria.md:4  "and/or"  "and/or" hides two different rules. Write the "and" case and the "or" case as separate statements.
```

What it flags:

| Kind | Examples | Not flagged when |
|---|---|---|
| Speed with no number | fast, quickly, real-time, as soon as possible | the line has a number ("within 2 seconds") |
| Quality with no measure | user-friendly, easy, intuitive, seamless, robust, efficient | |
| Amount with no number | some, several, many, large, sufficient | the line has a number |
| Open lists | etc., such as, and so on | |
| Two rules in one | and/or | |
| Escape clauses | if possible, as needed, appropriately, usually, somehow | |
| Placeholders | TBD, TBC, TODO | |
| Turkish | hızlı, kolay, kullanıcı dostu, gerekirse, mümkünse, bazı, vb. | |

Code blocks, inline code and link targets are skipped. Add `req-lint-ignore` anywhere on a line to keep it.

The same script works on its own, for example in CI:

```sh
node scripts/req-lint.mjs docs/requirements/*.md   # exit code 1 when something is found
```

It is a word list, not a judge. It cannot tell a missing negative path or a conflicting rule; that is what the
`requirement-review` skill is for.

## Related

- [criteria-coverage](https://github.com/muhsinayaz/criteria-coverage) reads criteria in the format the
  `acceptance-criteria` skill writes and reports which ones have a passing Playwright test.
- [UAT Desk](https://github.com/muhsinayaz/uat-desk) imports the table the `test-cases` skill writes and runs the UAT
  session with business users.

## Development

```sh
npm test                          # linter and hook tests
claude plugin validate .          # manifest and skill checks
claude --plugin-dir .             # try the plugin without installing it
```

Most of the content was written with Claude Code and reviewed by me. The rules in the skills come from my own
analysis and test work.

## License

MIT
