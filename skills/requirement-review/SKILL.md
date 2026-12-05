---
name: requirement-review
description: Review a requirement document, user story set, spec or acceptance criteria for gaps, ambiguity and untestable statements. Use when the user asks to review, check, critique or find problems in requirements, a BRD, FRD, spec or stories.
---

# Review requirements

Read a requirement document the way a tester, a developer and a business owner would, and report what each of
them would trip over. The goal is a short list of findings the analyst can act on, each backed by the exact text.

## Steps

1. Read the whole document before writing anything. Note the actors, the states, the numbers and the terms it
   defines.
2. If the document is a file, run the wording check first and use its output as a starting point:

   ```sh
   node "${CLAUDE_PLUGIN_ROOT}/scripts/req-lint.mjs" <file>
   ```

   The script only finds words. Judge each hit: "fast" in a background sentence is not a finding; "fast" in a rule
   is.
3. Go through the checklist below. For each problem, quote the shortest piece of text that shows it.
4. Write the report in the format at the end.

## Checklist

| Area | Look for |
|---|---|
| Testability | A rule with no measurable outcome; quality words with no number; "should" where it is unclear if the rule is mandatory |
| Boundaries | Limits with no side ("up to 10"); ranges with gaps or overlaps; rounding and currency not stated |
| Negative paths | What happens on missing data, wrong role, wrong state, duplicate, timeout, limit exceeded |
| Actors and permissions | An action with no actor; a role that can do something no rule allows; self-approval; delegation and absence |
| States | A status that is entered but never left, or left in a way not described; actions allowed in a state that should not be |
| Consistency | Two statements that conflict; a number that differs between sections; a term used with two meanings |
| Definitions | A term, code or abbreviation used and never defined |
| Data | Fields with no format, length or mandatory flag; where a value comes from; what is kept and for how long |
| Non-functional | Volume, response time, availability, audit trail, access logging, if the context needs them and they are missing |
| Scope | Statements that design the solution instead of the need; items that belong to a different feature |

Do not report style, grammar or formatting unless it changes the meaning.

## Severity

- **Blocker**: two readers would build or test different things, or a rule conflicts with another. Must be fixed
  before development.
- **Major**: a missing negative path, boundary or permission that will surface as a defect later.
- **Minor**: wording that is clear enough for the team now but will confuse a later reader.

## Report format

Start with one line: how many findings by severity. Then a table, most severe first:

```markdown
| # | Severity | Where | Text | Problem | Suggested rewrite |
|---|---|---|---|---|---|
| 1 | Blocker | 3.2 | "Requests above the limit go to finance" | 3.4 says the limit is checked "from 2,000"; the side of the limit differs | "Requests of more than 2,000 go to finance. A request of exactly 2,000 does not." |
```

- **Where** is a section number, heading or line number, whichever the document has.
- **Suggested rewrite** is a concrete sentence, not advice. When the right value is unknown, write the sentence with
  a placeholder and `[TO CONFIRM]`.

After the table, list **Questions for stakeholders**: one per open point, short enough to ask in a meeting, grouped
by who should answer if that is clear from the document.

Never state a finding you cannot point to in the text. If the document is silent on something, say "not covered",
not "wrong".
