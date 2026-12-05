---
name: test-cases
description: Derive test cases or UAT scenarios from acceptance criteria or requirements, with boundary values, negative paths and traceability to criterion ids, as a table ready for a spreadsheet. Use when the user asks for test cases, test scenarios, a UAT script or a test plan from criteria.
---

# Derive test cases from acceptance criteria

Produce the smallest set of test cases that checks every criterion, including its boundaries and failure paths,
and show which criterion each case covers.

## Steps

1. Read the criteria. If they have no ids, number them first (AC-1, AC-2, ...) and tell the user, because
   traceability needs ids.
2. For each criterion, decide the cases with these techniques, in this order:
   - **Main path**: one case that shows the rule working.
   - **Boundary values**: for every limit, the value on the limit, just inside and just outside. For "at most
     10,000" that is 10,000 (pass), 10,000.01 (fail), and the lowest valid value.
   - **Equivalence classes**: one case per class of input that the rule treats differently (empty, wrong type,
     negative, valid).
   - **Roles and states**: the same action by each role that the rule names, and in each state where it should and
     should not be allowed.
   - **Negative paths**: what the criterion forbids, and what the user sees when it happens.
3. Merge cases that check the same thing. One case may cover several criteria; list all of them.
4. Check coverage: every criterion has at least one case. Criteria marked `[manual]` still get a case; they are run
   by hand.
5. Ask whether the user wants UAT scenarios (business language, end to end, for business users) or system test
   cases (precise inputs, one rule at a time). If they did not say, write UAT scenarios for criteria about business
   rules and say so.

## Writing each case

- **Title** says what is checked, not "Test 1".
- **Steps** are numbered, one action each, with the concrete data to use: "Enter cost 10,000.01", not "Enter an
  invalid cost".
- **Expected result** is observable and matches the criterion's wording. Never "works correctly".
- **Test data** that must exist before the case starts goes into the first step ("Alex has a pending request of
  900").

## Output

A table the user can paste into Excel or Google Sheets, or import into UAT Desk
(https://github.com/muhsinayaz/uat-desk) as it is. Use these columns in this order:

| Id | Group | Title | Steps | Expected result | Criteria | Priority |
|---|---|---|---|---|---|---|

- **Id**: `UAT-01` for UAT scenarios, `TC-01` for system test cases, unless the user has a convention.
- **Group**: the heading the criterion sits under.
- **Criteria**: the criterion ids, comma separated.
- **Priority**: High for main paths and rules with money, access or data loss; Medium for other negative paths;
  Low for cosmetic and manual checks.

If the user wants a file, write tab-separated values (`.tsv`) so multi-line steps survive the paste, with each
multi-line cell in double quotes.

After the table, add a short coverage list: each criterion id with the case ids that cover it. Flag any criterion
you could not write a case for, and why (usually: the criterion is not testable as written; suggest a rewrite).
