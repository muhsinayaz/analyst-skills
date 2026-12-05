# Review of notes.md

Example output of the `requirement-review` skill run on [`notes.md`](notes.md). 3 blockers, 4 major, 1 minor.

| # | Severity | Where | Text | Problem | Suggested rewrite |
|---|---|---|---|---|---|
| 1 | Blocker | line 8 | "Limit is around 2,000" | The limit and its side are unknown, so two builds would route a 2,000 request differently | "A request of more than 2,000 also needs the learning team. A request of exactly 2,000 does not. [TO CONFIRM: Kim]" |
| 2 | Blocker | line 7 | "approves and/or rejects" | Two decisions merged; the rule for each is unclear | "The manager approves or rejects a pending request. Rejecting needs a comment that the employee can see." |
| 3 | Blocker | line 10 | "handle managers' own requests appropriately" | No rule. Who decides on a manager's own request? | "Nobody can decide on their own request. A manager's own request goes to their manager." |
| 4 | Major | line 6 | "Course, cost, date, provider etc." | Open list; mandatory fields not stated | "Course name, cost and start date are required. Provider is optional." |
| 5 | Major | line 9 | "Max cost 10k" | Lower bound and the side of the upper bound missing; past dates not covered | "Cost must be above 0 and at most 10,000. The start date cannot be in the past." |
| 6 | Major | line 11 | "cancel if needed" | No state rule. Can a decided request be cancelled? | "The employee can withdraw a request while it is pending. A decided request cannot be withdrawn." |
| 7 | Major | line 13 | "TBD how old" | Placeholder in a rule | "A request waiting more than [5] working days is highlighted in the approver's queue. [TO CONFIRM]" |
| 8 | Minor | line 12 | "should be fast" | Speed with no number; for an email, delivery time is rarely the point | "The employee gets an email when their request is approved or rejected." (manual check) |

## Questions for stakeholders

- Kim (learning team): is the limit "more than 2,000" or "2,000 or more"?
- Process owner: after how many working days is a request "old"?
- Process owner: can an employee withdraw a request after the manager approved it but before the learning team did?
