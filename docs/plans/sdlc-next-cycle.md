# Login AI next SDLC cycle: contact CTA measurement

Status: proposal only; not started. Prepared for LA-16 on 2026-12-08.

## Evidence

- Yandex Metrica counter `109615934` recorded 66 non-robot visits and 44 users from 2026-11-08 through 2026-12-07.
- All 10 currently registered goals had zero reaches in that period. This does not establish that the site had no contact intent; the sample is small.
- The site code defines 21 CTA source events mapped to eight grouped CTA goals, plus one separate CTF completion event. The connected Metrica MCP provides read and goal-list access. The current counter already has the ten planned goals, so no goal-creation write is needed for this configuration. `YANDEX_METRIKA_OAUTH_TOKEN` is required only if the repository's local `--apply` script must create missing goals; it is not required for MCP reads or goal listing. See `metrika-top-10-goals.md` and LA-7.

## Hypothesis

The solution-page footer CTA can be measured reliably once its exact Metrica goal is registered and the event is checked end to end. Current analytics are insufficient to evaluate this contact path.

## Proposed experiment

1. Keep the approved grouped goal scope and current counter configuration in sync. If a future change requires goal creation, provision the local apply script's token through the protected project environment; do not request it for reads or listing.
2. Run a controlled test interaction from a test session and confirm the intended mapped goal and event parameters.
3. Confirm that the counter records exactly the intended event and that unrelated page events do not satisfy it.
4. After technical verification, observe this CTA path for 14 days and record visits, CTA reaches, and confirmed contact submissions separately. Do not equate CTA clicks with leads.

## Proposed guardrails and decision

- **Cost cap:** 0 RUB; no paid traffic or new vendor spend.
- **Owner:** not assigned. Product decision owner and technical executor must be confirmed before starting.
- **Review date:** set after the approved goal is registered; target 14 days after the controlled tracking check.
- **Technical success:** the test session records the intended grouped CTA goal with its original event identifier in `placement`, with no unrelated goal used as evidence.
- **Product success threshold:** not set. The product owner must choose a meaningful contact-submission target before the 14-day observation begins; do not infer one from the 30-day report.
- If technical success fails, fix registration or event wiring before interpreting production data. If tracking succeeds but no contacts arrive, review the path and gather more evidence; do not conclude that demand is absent from this small sample.

## Open inputs before start

- Product decision owner and technical executor.
- A controlled test session and a deployed or test site that serves the current CTA mapping. A write credential is needed only if goal definitions change.
- Product success threshold for confirmed contact submissions.
- Calendar date for the controlled check and 14-day review.
