export const customer_experienceEn = {
  ctaBanner: {
    title: "We'll review your customer service",
    text: "Tell us where customers wait the longest. We'll show how AI offloads support and speeds up replies on your scenarios.",
    buttonLabel: "Discuss scenarios",
  },
  navTitle: "Customer Experience",
  title: "Improving Customer Experience",
  tagline: "Answer customers faster, anticipate their needs, and keep them loyal.",
  description:
    "We make customer service fast, personalized, and omnichannel: from chatbots to feedback analysis and personal recommendations.",
  features: [
    {
      title: "Chatbots and assistants",
      text: "Instant answers in chat, messengers, and on your website 24/7 – in Russian and other languages.",
    },
    {
      title: "Personal recommendations",
      text: "We match products and services to each customer based on their behavior and preferences.",
    },
    {
      title: "Feedback analysis",
      text: "We detect the sentiment of reviews and inquiries and find weak points in your service.",
    },
    {
      title: "Omnichannel",
      text: "A unified customer history across all channels: website, phone, messengers, offline stores.",
    },
  ],
  processSteps: [
    {
      title: "Customer journey audit",
      text: "We find where customers wait the longest and where leads are lost. We count drop-off points per channel.",
    },
    {
      title: "Scenarios and integrations",
      text: "We design bot dialogs and connect them to your systems: CRM, product catalog, order history.",
    },
    {
      title: "Launch and training",
      text: "We launch on one channel, collect dialogs, and improve on real messages. For the first 2–3 weeks we fine-tune manually.",
    },
    {
      title: "Scale across channels",
      text: "After the first channel works, we connect the rest: website, phone, messengers, offline stores.",
    },
  ],
  fitItems: [
    {
      title: "High support load",
      text: "The same customer questions repeat, the queue grows, and answers get late.",
      positive: true,
    },
    {
      title: "A sales team stuck in routine",
      text: "Managers spend time on qualifying questions instead of closing deals.",
      positive: true,
    },
    {
      title: "Bespoke manual service",
      text: "Every customer is unique and needs live support from start to finish. A bot here is noise, not help.",
      positive: false,
    },
    {
      title: "No customer database",
      text: "Without purchase and contact history, there is no basis for personal recommendations.",
      positive: false,
    },
  ],
  precedents: [
    {
      title: "Bot handles typical support questions",
      text: "A chatbot took over common tickets: order status, returns, store addresses, delivery times. Operators stayed on complex dialogs that need a human decision.",
      metricValue: "−45%",
      metricLabel: "tickets that reached an operator",
    },
  ],
  faqItems: [
    {
      question: "Will the bot sound robotic?",
      answer:
        "We fine-tune on your real dialogs and match the tone to the brand. The bot honestly says where its scope ends and a human takes over.",
    },
    {
      question: "How fast will the bot learn?",
      answer:
        "Core scenarios work from day one. Over 2–4 weeks of real messages we reach 80–90% answer quality.",
    },
    {
      question: "Do you support messengers?",
      answer:
        "Yes: Telegram, WhatsApp, VK, and a website widget. Customer history is unified, and a dialog can move between channels without losing context.",
    },
    {
      question: "What about privacy?",
      answer:
        "Customer data never leaves your perimeter or a protected cloud. We configure retention and access policies.",
    },
  ],
  deliverables: [
    {
      title: "Support scenarios and escalation rules",
      text: "An intent map, answer sources, handoff conditions, and a review path for uncertain responses.",
    },
  ],
  sections: [
    {
      title: "Analytics and Quality Control",
      items: [
        "We set up a single dashboard with key metrics: first response time, CSAT, NPS, and first-contact resolution rate. You see the load on each channel in real time, not three days later in a report. Metrics refresh every 15 minutes, and anomalies arrive in your messenger.",
        "Every conversation gets a quality score across twenty parameters: answer accuracy, compliance with guidelines, courtesy, and resolution speed. Once a week we audit a random sample of a hundred dialogues and fix the gaps we find in scenarios within two business days. The results are visible in the report.",
        "We test scenario variants through A/B testing on real traffic: one group of users gets one answer, the other gets a different one. Over two weeks we collect statistics and pick the variant with the highest CSAT. You do not have to guess which tone or wording works better, the numbers decide for you.",
        "We set SLA targets for each channel and request type, defining the maximum response time for chat, calls, and email. The overdue trigger fires a minute before the deadline, and the manager sees a red marker in the queue. Within a quarter you cut SLA violations by 30-50% without growing the support team.",
        "We deliver reports every week and every month with trends across each direction and channel. You understand which channel is growing fastest, where processing is slowing down, and which scenarios need rework. The team gets a concrete action plan, not abstract recommendations buried in a slide deck.",
        "Dashboards are built on the first day of the pilot, but the full picture takes shape over three to four weeks, once enough data accumulates for trend analysis. This is not a flaw but the reality: metrics without history show you only the current moment. We warn you about this upfront, so early numbers are not treated as final.",
      ],
    },
    {
      title: "Smart Routing and Load Distribution",
      items: [
        "The AI classifies every incoming request by topic, complexity, and emotional tone within three seconds of arrival. The customer does not wait for an agent to read their email, the request goes straight to the right specialist. Average routing time drops from two minutes down to five seconds.",
        "We configure routing rules for your departments: tech support, billing, sales, returns. Each department gets its own queue with priorities and maximum response times. When the bot cannot solve the issue, it hands the request to a human agent with the full conversation context. The rules are easy to update without bringing in developers.",
        "Routing accounts for the customer language and switches the bot without any delay. A single bot handles Russian, English, Kazakh, and other languages without requiring a separate pipeline for each one. You save on multilingual teams and give the customer an answer in their native language.",
        "When load spikes, the system automatically redistributes requests among agents. You do not open extra shifts by hand, the bot takes over initial filtering, and agents receive only the requests that need a human response. A fivefold surge passes without queues, and the conversation history is preserved.",
        "For VIP customers and major deals we set up priority routing. These requests are handled first and reach senior managers without delay. It costs a few hours of configuration, but immediately cuts key customer churn by 15-20% in the first quarter, and a cap on such requests protects your support budget.",
        "Routing runs steadily, but old rules lose relevance when your product or department structure changes. We revisit the logic with your team periodically, typically once a quarter, and updated rules take effect the next day. Without this, routing accuracy drops by 10-15% over six months.",
      ],
    },
    {
      title: "Proactive Customer Retention and Loyalty Recovery",
      items: [
        "We track churn signals: a sharp drop in contact frequency, negative phrasing in chat, and a rise in complaints. One week before a customer leaves you receive a list of at-risk accounts scored from ten to a hundred points. A timely save costs five times less than acquiring a new customer, and the score is recalculated every night.",
        "We launch proactive campaigns for customers with high churn risk. The bot offers a discount on the next order, a free consultation, or priority support, without waiting for a complaint. Retention conversion through a proactive offer reaches 25-35%, and the contact cost is ten times lower than a cold call. The first campaign starts in week three.",
        "We restore loyalty after a bad experience through personalized compensation. The system automatically offers a discount, subscription extension, or refund depending on the severity of the situation. The customer gets a resolution within an hour instead of waiting three days for a responsible manager to reply. Compensations without approval work up to a preset amount.",
        "We run regular CSAT surveys after every completed interaction. You get statistics by channel and by agent, you see where customers are unhappy, and you take action before the dissatisfaction turns into churn. Closing the feedback loop takes two business days, and the questions take the customer less than a minute.",
        "We build a loyalty program based on behavioral data: purchase frequency, average order value, number of support contacts. Customers with personalized offers return 40% more often than those who receive generic promotions. However, building the profile requires at least three months of history, and bonuses accrue automatically after every order.",
        "Proactive retention delivers strong results, but not every customer is ready for unexpected offers. Some audiences perceive a reminder bot as intrusive. We tune the contact frequency and channel for each segment, but mistakes happen, and unsubscribe rates from outreach campaigns rise by 5-8%. A pilot on a small sample reduces the risk.",
      ],
    },
  ],
};
