# Yandex Metrika contact goals

The site uses counter `109615934`. Contact-oriented links carry a
`data-ym-goal` identifier. The shared click handler calls `reachGoal` and waits
for the counter callback before navigating to contacts, with a one-second
fallback when the counter is unavailable. Goal parameters contain only the
current pathname and document language. Calculator configuration is kept in
the contacts URL but is never sent to Metrika.

Create a JavaScript-event goal for each identifier below in the Metrika
counter. Goal identifiers are intentionally distinct by CTA placement so the
reports show which contact entry point was used. Locale is available in the
event parameter; RU and EN do not need duplicate goals.

The repository keeps these identifiers in `src/shared/data/ymGoals.ts` and
checks that they are unique and documented. To inspect the API payloads without
writing to the counter, run `npm run metrika:goals`. To create only missing
goals, set `YANDEX_METRIKA_OAUTH_TOKEN` in the local environment and run
`npm run metrika:goals -- --apply`. The script skips existing exact JavaScript
event goals and stops on name or condition conflicts; it never deletes goals.
The counter ID defaults to `109615934` and can be overridden with
`YANDEX_METRIKA_COUNTER_ID`. Never commit OAuth credentials.

The script uses Yandex's [Management API goal creation method](https://yandex.com/dev/metrika/en/management/openapi/goal/addGoal)
and [goal list method](https://yandex.com/dev/metrika/en/management/openapi/goal/goals).

| Identifier | Placement |
| --- | --- |
| `home_footer_cta` | Home page closing CTA |
| `cases_hub_cta` | Cases index closing CTA |
| `case_detail_cta` | Case detail closing CTA |
| `investors_hero_cta` | Investors page hero |
| `investors_cta` | Investors page closing CTA |
| `services_hub_cta` | Services index closing CTA |
| `service_detail_hero` | Service detail hero |
| `service_detail_footer_cta` | Service detail closing CTA |
| `service_group_cta` | Service group page closing CTA |
| `service_direction_cta` | Service direction page closing CTA |
| `solutions_hub_cta` | Solutions index closing CTA |
| `solution_detail_offer` | Solution detail offer block |
| `solution_detail_showcase` | Solution detail showcase action |
| `solution_detail_footer_cta` | Solution detail closing CTA |
| `news_hub_cta` | News index closing CTA |
| `news_empty_state` | Empty news state CTA |
| `news_detail_cta` | News detail closing CTA |
| `calculator_primary` | Calculator primary action |
| `calculator_secondary` | Calculator secondary action |
| `showcase_demo` | Showcase demo CTA |
| `showcase_banner` | Showcase banner CTA |
| `service_home_order` | Home service spotlight order CTA |
| `ctf_game_completed` | CTF kids game completion (existing event) |

The CTF goal is an existing non-contact conversion and stays separate from the
contact goals. Navigation links, direct email links, and other non-contact
actions are not tracked as contact conversions.
