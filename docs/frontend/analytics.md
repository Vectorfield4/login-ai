# Yandex Metrika contact goals

The site uses counter `109615934`. Contact-oriented links carry a
`data-ym-goal` event identifier. The shared click handler maps that identifier
to one of eight grouped CTA targets, then calls `reachGoal` with the source
event as `placement`, the current pathname as `page`, and the document language
as `lang`. It waits for the counter callback before navigating to contacts,
with a one-second fallback when the counter is unavailable. Calculator
configuration is kept in the contacts URL but is never sent to Metrika.

The Metrika counter has eight grouped CTA goals, one email auto-goal, and one
separate CTF completion goal. The source identifiers below remain distinct for
placement-level reporting; RU and EN share a goal and are distinguished by the
`lang` event parameter.

The repository keeps the event-to-goal mapping and grouped definitions in
`src/shared/data/ymGoals.ts`. Run `npm run metrika:goals` to inspect the nine
user-created action-goal definitions. To create only missing definitions, set
`YANDEX_METRIKA_OAUTH_TOKEN` for the local process and run
`npm run metrika:goals -- --apply`. The script skips matching existing action
conditions and stops on name or condition conflicts; it never deletes goals.
This local token is not required for MCP reads or goal listing. The counter ID
defaults to `109615934` and can be overridden with
`YANDEX_METRIKA_COUNTER_ID`. Never commit OAuth credentials.

The script uses Yandex's [Management API goal creation method](https://yandex.com/dev/metrika/en/management/openapi/goal/addGoal)
and [goal list method](https://yandex.com/dev/metrika/en/management/openapi/goal/goals).

| Event identifier | Placement |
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
| `showcase_demo` | Showcase demo CTA |
| `showcase_banner` | Showcase banner CTA |
| `service_home_order` | Home service spotlight order CTA |
| `ctf_game_completed` | CTF kids game completion (existing event) |

The CTF goal is an existing non-contact conversion and stays separate from the
eight grouped CTA goals. Its completion event is emitted by the game in
`public/games/ctf-kids/index.html`. Navigation links, direct email links, and
other non-contact actions are not tracked as CTA conversions.
