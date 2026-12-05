---
name: acceptance-criteria
description: Write testable acceptance criteria from a user story, meeting notes or a feature description. Use when the user asks for acceptance criteria, ACs, done criteria, business rules or Given/When/Then scenarios for a feature.
---

# Write testable acceptance criteria

Turn the input (a story, notes from a workshop, an email, a rough description) into acceptance criteria that a
tester can check without asking the analyst what was meant.

## Before writing

1. Read everything the user gave. If they point to files, read those too.
2. List the actors, the objects and the states the feature touches. If a state or role appears that the input does
   not explain, do not invent its rules. Note it as an open question.
3. Find the numbers: limits, amounts, durations, counts. Every limit gets at least one criterion that names it.

## Rules for each criterion

- **One behaviour per criterion.** If a sentence has "and" joining two outcomes that can fail separately, split it.
- **Observable outcome.** Say what the user sees, what is saved, or what is refused, and with which message if the
  message matters. Not "the system handles X".
- **Exact boundaries.** "above 2,000" and "2,000 or more" are different rules. Say which side the limit itself is on.
- **Negative paths.** For every rule that allows something, ask what happens when it is not allowed: missing data,
  wrong role, wrong state, duplicate, limit exceeded.
- **No untestable words.** Avoid fast, easy, user-friendly, appropriate, some, etc., and/or, if possible. Replace
  them with a number, a list or a condition. If the input itself is vague and the value is unknown, write the
  criterion with the best guess and mark it `[TO CONFIRM]`.
- **No solution design.** Describe behaviour, not screens or tables, unless the user asked for UI criteria.
- **Manual checks.** If a criterion can only be checked by a person (an email arrives, a printout looks right), add
  `[manual]` at the end of the line.

## Format

Use Markdown, grouped by heading, with an id at the start of each line. Ask the user for the id prefix if they
have one (for example a Jira project key); otherwise derive a short prefix from the feature name and say so.

```markdown
## Submitting a request

- **TR-01** An employee can submit a request with course name, provider, cost and start date.
- **TR-02** Course name, cost and start date are required. When one is missing, the request is not saved and the
  form shows which field is missing.
- **TR-03** Cost must be above 0 and at most 10,000.
```

This format is read directly by [criteria-coverage](https://github.com/muhsinayaz/criteria-coverage), which links
criteria to Playwright tests by tag (`@TR-03`), and by the `test-cases` skill in this plugin.

When the user asks for Given/When/Then, keep the id and write the scenario under it:

```markdown
- **TR-09** Requests above the budget limit need the learning team.
  - Given a request of 2,000.01
  - When the manager approves it
  - Then its status is "Pending learning team"
```

## After the criteria

End with two short sections:

1. **Open questions.** Every `[TO CONFIRM]` item and every gap found while writing, each as a question someone can
   answer with one sentence, and who is likely to know.
2. **Out of scope.** Anything the input mentioned that you deliberately did not turn into a criterion, with the
   reason.

Do not add a summary paragraph after these. If the user asked for a file, write it; otherwise reply with the
Markdown.
