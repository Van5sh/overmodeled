# Metrics

## North Star: qualified reports per week

A **qualified report** shows more than $5,000 a month of spend *after* optimisation, and was opened again or by a second person within seven days.

Both halves matter:

- **Spend after optimisation** is what Meterline can sell to. Savings alone mislead: a workload that falls from $13,000 to $300 is a great result for the user and no business for Meterline.
- **Opened again** shows somebody used the report, usually to argue for a migration. It also filters out people typing large numbers to see what happens.

People check their LLM bill a few times a year, so daily or weekly active users would look like failure even if the tool worked perfectly. Emails collected would reward pushing the form harder, not a better report.

## Three inputs that drive it

| Input | Why it moves the North Star | Starting target |
|---|---|---|
| **Completion:** visitors who create a report | Token counts are where people give up, so this measures the plain-English intake | 20% |
| **Fit:** reports with over $5,000 a month left | Shows whether we reach companies or hobbyists | 4% |
| **Spread:** reports opened by someone other than the creator | Measures the loop and whether the report is worth forwarding | 15% |

One guardrail: the share of reports that say "you're already running lean". If it falls to zero, we've probably broken our honesty and should look at the rules.

## What I'd instrument first

Five server-side events, with no personal data:

1. `intake_result`: worked, or which failure, and how many estimated fields were edited afterwards
2. `form_error`: which field
3. `report_created`: current spend, optimised spend, verdict, and whether intake was used
4. `report_opened`: creator or not, days since creation
5. `lead_created`: kind

I'd start with `intake_result` and `report_created`. Together they show whether the text box gets more people to a report, which is the biggest product bet here. None of this is built yet. Until it is, the database already gives reports, spend and leads per day.

## Numbers that would change direction

- **Under 1% of reports qualify after the first 1,000.** We're attracting hobby projects. Stop broad posts and put the time into direct outreach to companies of the right size.
- **Under 5% opened by a second person after 500 reports.** The report isn't being used to convince anyone. Rebuild it as a migration proposal before spending on traffic.
- **Intake users finish no more often than form users after 500 uses.** Remove the AI step and work on better defaults or a usage CSV import.
- **More than 30% of qualified leads say on calls that the recommended model failed their tests.** The tier rules are wrong. Pause outreach and fix them, because trust is the product.
