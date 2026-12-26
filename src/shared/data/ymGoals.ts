/** Event identifiers emitted by Login AI before they are grouped in Metrica. */
export const YM_GOALS = {
  homeFooterCta: "home_footer_cta",
  casesHubCta: "cases_hub_cta",
  caseDetailCta: "case_detail_cta",
  investorsHeroCta: "investors_hero_cta",
  investorsCta: "investors_cta",
  servicesHubCta: "services_hub_cta",
  serviceDetailHero: "service_detail_hero",
  serviceDetailFooterCta: "service_detail_footer_cta",
  serviceGroupCta: "service_group_cta",
  serviceDirectionCta: "service_direction_cta",
  solutionsHubCta: "solutions_hub_cta",
  solutionDetailOffer: "solution_detail_offer",
  solutionDetailShowcase: "solution_detail_showcase",
  solutionDetailFooterCta: "solution_detail_footer_cta",
  newsHubCta: "news_hub_cta",
  newsEmptyState: "news_empty_state",
  newsDetailCta: "news_detail_cta",
  calculatorPrimary: "calculator_primary",
  showcaseDemo: "showcase_demo",
  showcaseBanner: "showcase_banner",
  serviceHomeOrder: "service_home_order",
  ctfGameCompleted: "ctf_game_completed",
  tradingTerminal: "trading_terminal_activated",
} as const;

export type YmGoal = (typeof YM_GOALS)[keyof typeof YM_GOALS];

/** Group contact events by destination and keep interactive goals independent. */
export const YM_GOAL_TARGETS: Record<YmGoal, string> = {
  [YM_GOALS.homeFooterCta]: "home_footer_cta",
  [YM_GOALS.casesHubCta]: "case_contact",
  [YM_GOALS.caseDetailCta]: "case_contact",
  [YM_GOALS.investorsHeroCta]: "investor_contact",
  [YM_GOALS.investorsCta]: "investor_contact",
  [YM_GOALS.servicesHubCta]: "service_contact",
  [YM_GOALS.serviceDetailHero]: "service_contact",
  [YM_GOALS.serviceDetailFooterCta]: "service_contact",
  [YM_GOALS.serviceGroupCta]: "service_contact",
  [YM_GOALS.serviceDirectionCta]: "service_contact",
  [YM_GOALS.solutionsHubCta]: "solution_contact",
  [YM_GOALS.solutionDetailOffer]: "solution_contact",
  [YM_GOALS.solutionDetailShowcase]: "showcase_contact",
  [YM_GOALS.solutionDetailFooterCta]: "solution_contact",
  [YM_GOALS.newsHubCta]: "news_contact",
  [YM_GOALS.newsEmptyState]: "news_contact",
  [YM_GOALS.newsDetailCta]: "news_contact",
  [YM_GOALS.calculatorPrimary]: "calculator_contact",
  [YM_GOALS.showcaseDemo]: "showcase_contact",
  [YM_GOALS.showcaseBanner]: "showcase_contact",
  [YM_GOALS.serviceHomeOrder]: "service_contact",
  [YM_GOALS.ctfGameCompleted]: "ctf_game_completed",
  [YM_GOALS.tradingTerminal]: YM_GOALS.tradingTerminal,
};

/** API definitions for grouped CTA goals, CTF completion and trading demo activation. */
export const YM_GOAL_DEFINITIONS = [
  {
    name: "calculator_contact",
    target: "calculator_contact",
    type: "contain",
    url: "calculator_",
  },
  { name: "service_contact", target: "service_contact", type: "contain", url: "service" },
  { name: "solution_contact", target: "solution_contact", type: "contain", url: "solution" },
  {
    name: "home_contact",
    target: "home_footer_cta",
    type: "exact",
    url: "home_footer_cta",
  },
  { name: "case_contact", target: "case_contact", type: "contain", url: "case" },
  { name: "investor_contact", target: "investor_contact", type: "contain", url: "investor" },
  { name: "content_contact", target: "news_contact", type: "contain", url: "news" },
  { name: "showcase_contact", target: "showcase_contact", type: "contain", url: "showcase" },
  {
    name: "ctf_game_completed",
    target: "ctf_game_completed",
    type: "contain",
    url: "ctf_game_completed",
  },
  {
    name: "trading_terminal_activated",
    target: "trading_terminal_activated",
    type: "exact",
    url: "trading_terminal_activated",
  },
] as const;
