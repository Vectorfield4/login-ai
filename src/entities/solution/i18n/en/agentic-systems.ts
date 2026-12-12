export const agentic_systemsEn = {
  ctaBanner: {
    title: "We'll build an agent on your process",
    text: "Pick an operation with clear rules, such as lead processing. We'll check data access and agree on a plan for the prototype, pilot, and rollout.",
    buttonLabel: "Request a pilot",
  },
  navTitle: "Agentic Systems",
  title: "Business Process Modernization with Agentic Systems",
  tagline: "AI agents for repeatable workflows, connected data, and controlled actions.",
  description:
    "An agentic system combines a model, workflow rules, and connected data sources. The agent gets approved context, proposes or takes the next step, and records the result. You can require employee approval for disputed or irreversible actions. During a pilot, the team checks examples, sets handoff criteria, and identifies data the agent must not use.",
  cycle: {
    title: "How an agentic system works",
    subtitle:
      "Autonomy depends on the process: the system can draft a response, take an approved action, or stop and request a review.",
    feedback:
      "The result is recorded in a log. The process owner reviews exceptions and can update the rules for the next run.",
    steps: [
      {
        title: "Receive a goal and context",
        text: "The system receives an event and only the information needed for the selected scenario.",
      },
      {
        title: "Plan the next step",
        text: "The agent chooses an action using the process rules and available data.",
      },
      {
        title: "Use tools and data",
        text: "The agent checks approved sources or prepares an action in a connected system.",
      },
      {
        title: "Check the limits",
        text: "If information is missing, rules conflict, or an action is sensitive, the system asks a person to review it.",
      },
      {
        title: "Record the outcome",
        text: "The result and any handoff remain in the activity log for review and monitoring.",
      },
    ],
  },
  scenarios: {
    title: "Where teams use agentic systems",
    subtitle:
      "Start with one repeatable operation. Set the actions an agent may take and the cases where it must stop.",
  },
  control: {
    title: "What an employee sees during review",
    subtitle:
      "The activity log records the action, the sources used, and why a task was handed to a person.",
    demoLabel: "Demonstration mockup",
    taskTitle: "Agent task",
    taskLabel: "Document for review",
    taskName: "Check payment document details",
    pending: "Waiting for review",
    events: [
      { time: "10:14", actor: "Source system", label: "File received from an approved source." },
      { time: "10:15", actor: "Agent", label: "Details matched against the counterparty record." },
      { time: "10:15", actor: "Agent", label: "An account number mismatch was found." },
      {
        time: "10:16",
        actor: "Workflow",
        label: "No record was changed. The task was sent to an employee.",
      },
    ],
    handoffTitle: "Employee review needed",
    handoffReason: "The agent stopped before confirming details that could affect a payment.",
    sources: ["Accounting system: counterparty record", "Document: payment request (sample)"],
    assignee: "Assigned to: accountant",
    nextStep: "Check the details, approve the action, or return the task for clarification.",
    disclaimer:
      "All data and labels in this mockup are illustrative. This is not a screen from a live product.",
  },
  fit: {
    title: "Check one process before a pilot",
    intro:
      "A pilot depends on a repeatable operation, available examples, and clear action limits, not company-wide readiness.",
    readyTitle: "Ready to assess a pilot",
    prepareTitle: "Prepare the process first",
    nextStep:
      "Next, write down the rules and exceptions, name a data owner, and check the statuses in the source system.",
    cta: "Discuss this process",
  },
  timeline: {
    title: "Delivery ranges and formats",
    intro:
      "For one task, timing depends on the stage outcome and data access. A pilot and a production rollout are estimated separately.",
    note: "Public offers show different ranges and define stages in different ways; they are not an industry standard. The 1–2 week prototype is a planning estimate for a test environment. The Login AI calculator estimates a typical one-process rollout at about 9 weeks, within the 6–10 week range. We agree on a start date after checking the process, examples, access, and system owners.",
    cta: "Review the calculator estimate",
    limitLabel: "Stage boundary:",
    startLabel: "The clock starts:",
    prototype: {
      title: "Prototype in a test environment",
      duration: "1–2 weeks",
      scope: "One scenario using prepared examples; a demo without writes to production systems.",
      limit:
        "Excludes production integrations, production writes, and extended outcome monitoring.",
      start:
        "The clock starts after a process owner is named and examples and a test environment are available.",
    },
    pilotSimple: {
      title: "Simple scenario pilot",
      duration: "2–4 weeks",
      scope:
        "One process and a limited sample. The team checks quality against a measure chosen in advance.",
      limit:
        "One channel or a ready API; production writes and additional processes are out of scope.",
      start: "After rules, examples, a success check, and read or draft access are agreed.",
    },
    pilotIntegrated: {
      title: "Pilot with an integration",
      duration: "4–8 weeks",
      scope: "One process connected to a business system, with exception checks and human handoff.",
      limit: "Complex APIs, poor data quality, and slow approvals require a revised estimate.",
      start:
        "After test access is granted, data formats are agreed, and integration owners are assigned.",
    },
    implementation: {
      title: "Production rollout for one process",
      duration: "6–10 weeks",
      scope:
        "Production integration, permissions, activity log, error handling, and monitoring for one agreed process.",
      limit:
        "A private environment, external licenses, and additional infrastructure are estimated separately.",
      start: "After pilot acceptance, production access approval, and support owners are in place.",
    },
    platform: {
      title: "Several processes or a closed environment",
      duration: "From 2–3 months",
      scope:
        "Shared architecture, roles and permissions, several integrations, and a staged rollout.",
      limit:
        "Timing depends on process count, integrations, and infrastructure constraints; rollout is phased.",
      start: "After infrastructure, security requirements, and the process backlog are reviewed.",
    },
  },
  features: [
    {
      title: "Incoming requests",
      text: "An agent classifies a request, retrieves the needed CRM details, and drafts a reply. Refunds, payment changes, and conflicting records go to an operator with their context attached.",
      bullets: [
        "Classify the request and choose its route.",
        "Find the record and check permitted fields.",
        "Draft a reply or send an exception to an operator.",
      ],
    },
    {
      title: "Documents and approvals",
      text: "An agent extracts document fields, checks them against a counterparty record, and flags mismatches. It prepares a draft; an employee confirms fields that affect accounting or payment.",
      bullets: [
        "Extract fields and check required values.",
        "Match the details against an accounting record.",
        "Send uncertain fields to an employee for review.",
      ],
    },
    {
      title: "Operations monitoring",
      text: "An agent checks events against process rules, flags an exception, and prepares a task for its owner. If the evidence is incomplete, it sends the signal to an employee instead of changing the record.",
      bullets: [
        "Check events against defined thresholds and statuses.",
        "Collect context and show the detected exception.",
        "Draft a task or send the signal to its owner.",
      ],
    },
  ],
  processSteps: [
    {
      title: "Process audit",
      text: "We select a repeatable operation, record its rules and current measures, then set the pilot boundary. We also note exceptions, manual correction rates, and source-data availability.",
    },
    {
      title: "Blueprint and prototype",
      text: "We show how an agent fits into your work: access rights, data, scenarios, and control points. A prototype checks the chosen path on prepared examples; it does not replace a production integration review.",
    },
    {
      title: "Pilot one process",
      text: "We start a limited pilot after checking the data and access. We measure quality, speed, and errors, then decide whether the process is ready for production. Before it starts, we set the sample, success criteria, and actions that stay with an employee.",
    },
    {
      title: "Scaling",
      text: "If the pilot meets agreed checks, we plan the next process and ongoing support. The plan covers monitoring, integration owners, and how workflow rules can change after launch.",
    },
  ],
  fitItems: [
    {
      title: "Repetitive operations",
      text: "Requests and documents are a fit when volume is steady, rules are clear, and past examples are available. Start with one operation whose result you can compare before and after the pilot.",
      positive: true,
    },
    {
      title: "A growing queue",
      text: "Before a pilot, compare inquiry volume, manual handling time, and the cost of exceptions. Use these figures to choose a scenario and a success measure. If rules vary by case, first collect decisions from the process owner.",
      positive: true,
    },
    {
      title: "Processes without clear rules",
      text: "If a decision depends on employee context and experience, first write down the rules and examples for review. Some operations may stay with a person after the pilot.",
      positive: false,
    },
    {
      title: "Fragmented systems",
      text: "If CRM or ERP records do not identify the customer, request, and status, agree on the fields and access first. Check data ownership and how missing values are fixed before connecting the agent.",
      positive: false,
    },
  ],
  precedents: [
    {
      title: "Automating routine requests for an online store",
      text: "In an online store project, an agent handled routine chat and email requests, clarified details, and placed orders; operators took the edge cases.",
      metricValue: "−70%",
      metricLabel: "request handling time",
    },
  ],
  faqItems: [
    {
      question: "How long does implementation take?",
      answer:
        "Timing depends on the number of processes and integrations, data readiness, access, and security review. The calculator gives a preliminary estimate for the selected configuration. After we review the process, we agree on separate calendar plans for the prototype, limited pilot, and production rollout. We need a process owner, test examples, and a list of systems involved to estimate the work.",
    },
    {
      question: "Which systems do you connect?",
      answer:
        "1C, Bitrix24, amoCRM, Telegram, email, and most systems with an API. If a system has no API, we discuss integration options separately. Before work starts, we check access limits, data formats, and how to test changes safely.",
    },
    {
      question: "What if an agent makes a mistake?",
      answer:
        "Agent actions are recorded in an activity log. We add human approval for financial or sensitive operations. During the pilot, we check error scenarios and agree on how to respond before scaling. Disputed requests and integration failures should go to an employee queue with their context attached.",
    },
    {
      question: "Do we need to change processes for AI?",
      answer:
        "An agent usually connects to an existing process. Before the pilot, we check access and agree which actions it can take on its own.",
    },
  ],
  deliverables: [
    {
      title: "Agent specification and integration map",
      text: "Pilot scope, agent scenarios, access rights, data sources, approval points, and required system connections. It also names system owners, test examples, exceptions, and the measures the team will review.",
    },
  ],
};
