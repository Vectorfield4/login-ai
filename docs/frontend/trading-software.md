# Trading software service

Login AI owns the service description and presentation. The commercial
intent is commissioning software for a defined strategy. The Russian query
cluster covers «разработка ПО для биржевой торговли», «разработка торговых
роботов» and broker API integration. Search demand has not been measured.
The page makes no return forecast. The calculator uses the existing
high-load backend estimate as a starting point for engineering costs.

## Publishing contract

The service fixture in `src/entities/service/model/fixtures/trading-software.ts`
selects the blocks. Its final copy lives in `src/entities/service/i18n/{ru,en}/trading-software.ts`.
Keep both locales in sync. Follow the published-copy rule in `AGENTS.md`.

| Block | Evidence and acceptance |
| --- | --- |
| TradingTerminal | The offer, client-supplied limits and contact link render in HTML. The WebP poster stays visible without WebGL, JavaScript or motion. The mobile layout stacks the offer and the control panel. |
| Features | Separate broker commands from exchange data. Check each integration against the platform documentation below. |
| Process, fit and scope | Distinguish client decisions from engineering responsibilities. Specify the test period, costs and time of data availability. |
| Deliverables, mechanism and tradeoffs | Explain how a client inspects the decision log, checks position limits and reconciles open orders after a disconnect. The worked example is illustrative. |
| Stack, calculator and FAQ | Match the tooling to the engineering scope. Explain the pricing basis and excluded costs. |
| Related offers and CTA | Link to existing engineering services and the systems solution. Verify the localized contact action separately from [terminal activation](analytics.md#trading-terminal-activation). |

Both routes appear in the service catalog, engineering group and sitemap.
Each is self-canonical. The language switch and alternate links pair
`/ru/services/trading-software/` with `/en/services/trading-software/`.
The Russian route is also `x-default`. The shared SEO resolver emits
Service and FAQPage structured data. The Blender cover supplies the social
preview. The browser demo simulates a disconnect locally.

AI Finance owns the offline experiment in `apps/moex-algo/replay` (AF-99).
It exercises a Python model, Rust execution checks and a TypeScript CLI
with a read-only MCP tool and Codex plugin on synthetic data. The site
does not call this code or provide downloads. Broker adapters and live
account access require separate client projects.

## References

The integration descriptions are based on the
[T-Invest sandbox](https://developer.tbank.ru/invest/api/sandbox-service-post-sandbox-order),
[ALOR order commands](https://alor.dev/docs/api/websocket/commands/overview),
[QUIK programming languages](https://arqatech.com/ru/products/quik/capabilities/integration/programming-languages/)
and [MOEX ISS](https://www.moex.com/a2193).

Login AI maintains working references in the primary checkout under
`data/raw/LA-45/`. Editors can refresh or recover the files from the
links below. Only editors and reviewers use these files. The static build
and Docker context exclude the research collection.

| Working material | Source and scope |
| --- | --- |
| `agentic-trading.pdf` | [Xia et al.](https://arxiv.org/abs/2605.19337) on evaluation methods and trading costs |
| `agentic-quant.pdf` | [Hua et al.](https://arxiv.org/abs/2608.31041) on order execution, risk and evaluation |
| `chan-excerpt.pdf` | [Wiley chapter excerpt](https://catalogimages.wiley.com/images/db/pdf/9781394378043.excerpt.pdf) for [Chan, second edition](https://www.wiley.com/en-us/shop/general-finance-investments/quantitative-trading-how-to-build-your-own-algorithmic-trading-business-2nd-edition-p-9781119800071) |
| `ml4t.md` | [Jansen, third edition](https://github.com/stefan-jansen/machine-learning-for-trading) companion guide |
| `cookbook.md` | [Strimpel, second edition](https://github.com/PacktPublishing/Python-for-Algorithmic-Trading-Cookbook-Second-Edition) companion guide |
| `swarm.json` | [Robotics study](https://pubmed.ncbi.nlm.nih.gov/42905801/) bibliographic record and abstract. Outside the trading scope and excluded from the offer. |
