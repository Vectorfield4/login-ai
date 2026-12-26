export const tradingSoftwareEn = {
  navTitle: "Trading bots",
  title: "Custom software development for exchange trading",
  description:
    "We build trading bots for your desk, backtest your rules on historical data and connect to your broker's API.",
  tagline:
    "You set limits for each account and instrument. The bot checks every order before submission and logs the reason for each decision.",
  ctaBanner: {
    title: "Which strategy would you like to automate?",
    text: "Send your entry and exit rules, the name of your broker and a sample trade with account details removed. We'll propose a test plan and estimate development costs.",
    buttonLabel: "Request a test plan",
  },
  features: [
    {
      title: "T‑Investments and Invest API",
      text: "We test how the bot places and cancels orders in T‑Bank's sandbox. We save a request ID for each order so we can trace it at the broker after a disconnect.",
    },
    {
      title: "ALOR OpenAPI",
      text: "If you amend limit orders frequently, we send commands over WebSocket. For individual orders on a schedule, we can use HTTP. We test the choice against your order flow.",
    },
    {
      title: "QUIK and QLua",
      text: "If your traders use QUIK, we write a QLua script for their workstation. You decide which actions require manual confirmation and how the bot should account for trades your team places by hand.",
    },
    {
      title: "MOEX ISS",
      text: "We retrieve instrument reference data and trading history from the Moscow Exchange information service within the terms of your subscription. Orders go through your broker.",
    },
  ],
  processSteps: [
    {
      title: "Define the rules",
      text: "Show us two trades you took and one signal you skipped. We record the entry conditions, position size and exit criteria together. These examples become acceptance tests.",
    },
    {
      title: "Backtest the strategy",
      text: "We tune parameters on an early period and lock them. We then calculate results on a later period after commission, spread and slippage. You can see the effect of each cost separately.",
    },
    {
      title: "Simulate an outage",
      text: "We disconnect the test system after a partial fill. You see the position the bot reconstructed on restart and why it allowed or blocked the next order.",
    },
    {
      title: "Compare decisions with your desk",
      text: "At first, the bot only logs signals during the trading session. You compare them with your trades and review discrepancies with us. Connecting to a live account requires your separate approval.",
    },
  ],
  fitItems: [
    {
      title: "You have a trading strategy",
      text: "You can explain how your decision changes when the spread widens or an exchange suspends trading in a particular security.",
    },
    {
      title: "Your team already does research",
      text: "Your analyst has a model in Python. Your trader needs to check its output against available prices and lot sizes.",
    },
    {
      title: "You want a ready-made strategy with a target return",
      text: "We implement your rules. We cannot guarantee returns on a live account.",
    },
    {
      title: "You want someone to manage your account",
      text: "You choose the instruments, allocate capital and retain control over when to stop trading. We are responsible for implementing the agreed specification.",
    },
  ],
  deliverables: [
    {
      title: "Bot source code",
      text: "Your repository includes the strategy code, an adapter for your chosen broker and tests. The build instructions let your team recreate the same version on your server.",
    },
    {
      title: "Trade report",
      text: "For each trade, the report links the original signal to the fill price and costs. Pick a losing day and repeat the calculation on the same data version.",
    },
    {
      title: "Operator guide",
      text: "Operators can stop new orders, cancel open orders or close a position. For each action, we identify who can approve it and how to verify the result with your broker.",
    },
  ],
  scope: [
    {
      title: "Market access",
      text: "We compare the markets and order types available to your account with the strategy requirements. We also check request rate limits with your broker.",
    },
    {
      title: "Historical portfolio composition",
      text: "For a portfolio of index stocks, we reconstruct the index membership on each date. The sample includes stocks that later left the index or stopped trading.",
    },
    {
      title: "Publication time",
      text: "If the signal uses company financials, we record the original publication time. Revised figures enter the calculation only when the company releases the correction.",
    },
  ],
  mechanism: [
    {
      title: "Position limit",
      text: "Suppose you set a limit of 10 lots. You hold 6 and an open buy order could add another 3. The bot rejects a new order to buy 2 lots and records the remaining capacity of 1 lot in the log.",
    },
    {
      title: "Reconciliation after a disconnect",
      text: "When a response times out, the bot pauses submissions and starts reconciliation. It uses the log, broker orders and fills to reconstruct the outstanding quantity. If the records disagree, the operator receives an alert and decides when to resume.",
    },
    {
      title: "Model controls",
      text: "For a machine learning model, we save the feature version and the training cutoff. The bot blocks new model signals when inputs go stale. We set the threshold according to how often each source updates.",
    },
  ],
  tradeoffs: [
    {
      title: "Data resolution",
      text: "A one-minute candle gives the high and low prices. If the price touches both exit thresholds in that minute, you need individual trade data to establish the sequence.",
    },
    {
      title: "Cost of waiting",
      text: "The bot may miss an entry at your target price while it waits for reconciliation. The report shows the wait time and signals for that interval.",
    },
    {
      title: "Log size",
      text: "Recording every change to the order book increases log size. We agree on separate retention periods for detailed market data and decision history, then configure a low disk space alert.",
    },
  ],
  techStack: [
    {
      subtitle: "Execution and research",
      description:
        "We implement limit checks and broker response handling in [Rust]. We train the model in [Python]. When the model changes, we rerun the same execution tests.",
      technologies: [
        {
          glossary:
            "The language for the module that tracks each order until it fills or the broker confirms cancellation.",
        },
        { glossary: "The language for preparing historical samples and comparing model versions." },
      ],
    },
    {
      subtitle: "Tools for your team",
      description:
        "We write the command-line interface (CLI) in [TypeScript] and package it with npm. An MCP server and a Codex plugin let a developer run a test scenario and read the results without account access.",
      technologies: [
        {
          glossary:
            "The language we use to define run commands and the report format for developer tools.",
        },
      ],
    },
  ],
  faqItems: [
    {
      question: "What do I need for an estimate?",
      answer:
        "Tell us your broker, market and decision frequency. Include a sample signal and the expected order size. An anonymized example is enough for the first estimate. Keep passwords and tokens private.",
    },
    {
      question: "How does the calculator estimate costs?",
      answer:
        "For a preliminary estimate, we use our high-load backend development rates. Select the team duration and project complexity. For a standby site in another region, enable the high availability option. Data subscriptions and brokerage fees are separate expenses.",
    },
    {
      question: "Can we start without machine learning?",
      answer:
        "Yes. If you describe a signal with a formula, we test that formula first. Once you have a model, we can compare the two over the same period with identical commissions and limits.",
    },
    {
      question: "Can our traders keep control of execution?",
      answer:
        "Yes. In advisory mode the bot sends your trader a signal, the calculated quantity and an expiry time. The trader enters the order in the terminal. The bot needs no permission to trade in this mode.",
    },
    {
      question: "How can I verify fault tolerance at handover?",
      answer:
        "Choose the failure points with us in advance. For example, the broker accepts an order but the response gets lost. After reconnection, compare the log with the order list on the test system. A single request should produce one order for the original quantity.",
    },
  ],
};
