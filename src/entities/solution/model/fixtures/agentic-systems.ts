import type { CalculatorSpec } from "@/shared/types/calculator";
import type { Solution } from "../solutions";

/**
 * Solution estimator. `agents` drive the recurring period (price per agent), the
 * `autonomy` level scales it, and RAG is always included: only its knowledge
 * base tier adds cost. Integrations with business systems and security are
 * add-on coefficients of the base, so the shared stack is not charged twice.
 */
const calculator: CalculatorSpec = {
  unit: "project",
  horizon: 1,
  fields: [
    {
      kind: "stepper",
      id: "agents",
      label: "calculator.fields.agentic-systems.agents",
      min: 1,
      max: 8,
      default: 1,
    },
    {
      kind: "segmented",
      id: "autonomy",
      label: "calculator.fields.agentic-systems.autonomy",
      options: [
        { value: "assistive", label: "calculator.options.assistive" },
        { value: "autonomous", label: "calculator.options.autonomous" },
      ],
      default: "assistive",
    },
    {
      kind: "segmented",
      id: "rag",
      label: "calculator.fields.agentic-systems.ragTier",
      options: [
        { value: "small", label: "calculator.options.ragSmall" },
        { value: "medium", label: "calculator.options.ragMedium" },
        { value: "large", label: "calculator.options.ragLarge" },
      ],
      default: "small",
      showOnResults: true,
    },
    {
      kind: "software-types",
      id: "integrations",
      label: "calculator.fields.agentic-systems.integrations",
      infoKey: "calculator.fields.agentic-systems.integrationHint",
      placement: "addons",
      default: [],
    },
    {
      kind: "toggle",
      id: "security",
      label: "calculator.fields.agentic-systems.security",
      infoKey: "calculator.fields.agentic-systems.securityHint",
      placement: "addons",
      default: false,
    },
  ],
  terms: [
    { kind: "setup", amount: 1250000, weeks: 8 },
    { kind: "perUnit", field: "agents", rate: 250000, weeksPerUnit: 0.75 },
    { kind: "multiplier", field: "autonomy", factors: { assistive: 1, autonomous: 1.5 } },
    { kind: "perOption", field: "rag", rates: { small: 0, medium: 300000, large: 600000 } },
    { kind: "addon", field: "integrations", equals: "erp", ref: "erp" },
    { kind: "addon", field: "integrations", equals: "crm", ref: "crm" },
    { kind: "addon", field: "integrations", equals: "cms", ref: "cms" },
    { kind: "addon", field: "integrations", equals: "mes", ref: "mes" },
    { kind: "addon", field: "integrations", equals: "wms", ref: "wms" },
    { kind: "addon", field: "integrations", equals: "task-tracker", ref: "task-tracker" },
    {
      kind: "perSelection",
      field: "integrations",
      rates: {
        erp: 120000,
        crm: 90000,
        cms: 60000,
        mes: 120000,
        wms: 90000,
        "task-tracker": 50000,
      },
      when: { field: "security", equals: "true" },
    },
    { kind: "perOption", field: "security", rates: { false: 0, true: 150000 } },
  ],
  included: [
    { kind: "technology", slug: "agentic" },
    { kind: "technology", slug: "llm" },
    { kind: "technology", slug: "rag", noteKey: "calculator.included.ragTier" },
  ],
};

export const agenticSystems: Solution = {
  slug: "agentic-systems",
  relatedArticles: ["ai-agents-support-autonomy", "conversational-bi-architecture"],
  navTitle: "solutions.agentic-systems.navTitle",
  title: "solutions.agentic-systems.title",
  tagline: "solutions.agentic-systems.tagline",
  description: "solutions.agentic-systems.description",
  price: { amount: 1500000, unit: "project" },
  calculator,
  packages: [
    { name: "pricing.packages.pilot", amount: 500000 },
    { name: "pricing.packages.implementation", amount: 1500000, from: true },
    { name: "pricing.packages.platform", amount: 4000000, from: true },
  ],
  ctaBanner: {
    title: "solutions.agentic-systems.ctaBanner.title",
    text: "solutions.agentic-systems.ctaBanner.text",
    buttonLabel: "solutions.agentic-systems.ctaBanner.buttonLabel",
  },
  audiences: ["audiences.manufacturers", "audiences.businessOwners"],
  tags: ["technologies.agentic"],
  features: [
    {
      title: "solutions.agentic-systems.features.0.title",
      text: "solutions.agentic-systems.features.0.text",
      bullets: [
        "solutions.agentic-systems.features.0.bullets.0",
        "solutions.agentic-systems.features.0.bullets.1",
        "solutions.agentic-systems.features.0.bullets.2",
      ],
    },
    {
      title: "solutions.agentic-systems.features.1.title",
      text: "solutions.agentic-systems.features.1.text",
      bullets: [
        "solutions.agentic-systems.features.1.bullets.0",
        "solutions.agentic-systems.features.1.bullets.1",
        "solutions.agentic-systems.features.1.bullets.2",
      ],
    },
    {
      title: "solutions.agentic-systems.features.2.title",
      text: "solutions.agentic-systems.features.2.text",
      bullets: [
        "solutions.agentic-systems.features.2.bullets.0",
        "solutions.agentic-systems.features.2.bullets.1",
        "solutions.agentic-systems.features.2.bullets.2",
      ],
    },
  ],
  cycleSteps: [
    {
      title: "solutions.agentic-systems.cycle.steps.0.title",
      text: "solutions.agentic-systems.cycle.steps.0.text",
    },
    {
      title: "solutions.agentic-systems.cycle.steps.1.title",
      text: "solutions.agentic-systems.cycle.steps.1.text",
    },
    {
      title: "solutions.agentic-systems.cycle.steps.2.title",
      text: "solutions.agentic-systems.cycle.steps.2.text",
    },
    {
      title: "solutions.agentic-systems.cycle.steps.3.title",
      text: "solutions.agentic-systems.cycle.steps.3.text",
    },
    {
      title: "solutions.agentic-systems.cycle.steps.4.title",
      text: "solutions.agentic-systems.cycle.steps.4.text",
    },
  ],
  timelineStages: [
    {
      title: "solutions.agentic-systems.timeline.prototype.title",
      duration: "solutions.agentic-systems.timeline.prototype.duration",
      scope: "solutions.agentic-systems.timeline.prototype.scope",
      limit: "solutions.agentic-systems.timeline.prototype.limit",
      start: "solutions.agentic-systems.timeline.prototype.start",
    },
    {
      title: "solutions.agentic-systems.timeline.pilotSimple.title",
      duration: "solutions.agentic-systems.timeline.pilotSimple.duration",
      scope: "solutions.agentic-systems.timeline.pilotSimple.scope",
      limit: "solutions.agentic-systems.timeline.pilotSimple.limit",
      start: "solutions.agentic-systems.timeline.pilotSimple.start",
      packageLabel: "pricing.packages.pilot",
    },
    {
      title: "solutions.agentic-systems.timeline.pilotIntegrated.title",
      duration: "solutions.agentic-systems.timeline.pilotIntegrated.duration",
      scope: "solutions.agentic-systems.timeline.pilotIntegrated.scope",
      limit: "solutions.agentic-systems.timeline.pilotIntegrated.limit",
      start: "solutions.agentic-systems.timeline.pilotIntegrated.start",
      packageLabel: "pricing.packages.pilot",
    },
    {
      title: "solutions.agentic-systems.timeline.implementation.title",
      duration: "solutions.agentic-systems.timeline.implementation.duration",
      scope: "solutions.agentic-systems.timeline.implementation.scope",
      limit: "solutions.agentic-systems.timeline.implementation.limit",
      start: "solutions.agentic-systems.timeline.implementation.start",
      packageLabel: "pricing.packages.implementation",
    },
    {
      title: "solutions.agentic-systems.timeline.platform.title",
      duration: "solutions.agentic-systems.timeline.platform.duration",
      scope: "solutions.agentic-systems.timeline.platform.scope",
      limit: "solutions.agentic-systems.timeline.platform.limit",
      start: "solutions.agentic-systems.timeline.platform.start",
      packageLabel: "pricing.packages.platform",
    },
  ],
  processSteps: [
    {
      title: "solutions.agentic-systems.processSteps.0.title",
      text: "solutions.agentic-systems.processSteps.0.text",
      processType: "discovery",
    },
    {
      title: "solutions.agentic-systems.processSteps.1.title",
      text: "solutions.agentic-systems.processSteps.1.text",
      processType: "system-design",
    },
    {
      title: "solutions.agentic-systems.processSteps.2.title",
      text: "solutions.agentic-systems.processSteps.2.text",
      processType: "prototyping",
    },
    {
      title: "solutions.agentic-systems.processSteps.3.title",
      text: "solutions.agentic-systems.processSteps.3.text",
      processType: "deployment",
    },
  ],
  fitItems: [
    {
      title: "solutions.agentic-systems.fitItems.0.title",
      text: "solutions.agentic-systems.fitItems.0.text",
      positive: true,
    },
    {
      title: "solutions.agentic-systems.fitItems.1.title",
      text: "solutions.agentic-systems.fitItems.1.text",
      positive: true,
    },
    {
      title: "solutions.agentic-systems.fitItems.2.title",
      text: "solutions.agentic-systems.fitItems.2.text",
      positive: false,
    },
    {
      title: "solutions.agentic-systems.fitItems.3.title",
      text: "solutions.agentic-systems.fitItems.3.text",
      positive: false,
    },
  ],
  precedents: [
    {
      title: "solutions.agentic-systems.precedents.0.title",
      text: "solutions.agentic-systems.precedents.0.text",
      metricValue: "solutions.agentic-systems.precedents.0.metricValue",
      metricLabel: "solutions.agentic-systems.precedents.0.metricLabel",
    },
  ],
  faqItems: [
    {
      question: "solutions.agentic-systems.faqItems.0.question",
      answer: "solutions.agentic-systems.faqItems.0.answer",
    },
    {
      question: "solutions.agentic-systems.faqItems.1.question",
      answer: "solutions.agentic-systems.faqItems.1.answer",
    },
    {
      question: "solutions.agentic-systems.faqItems.2.question",
      answer: "solutions.agentic-systems.faqItems.2.answer",
    },
    {
      question: "solutions.agentic-systems.faqItems.3.question",
      answer: "solutions.agentic-systems.faqItems.3.answer",
    },
  ],
  deliverables: [
    {
      title: "solutions.agentic-systems.deliverables.0.title",
      text: "solutions.agentic-systems.deliverables.0.text",
    },
  ],
  relevants: [
    {
      type: "solution",
      slug: "customer-experience",
      noteKey: "relevants.agentic-systems.customer-experience",
    },
    {
      type: "solution",
      slug: "app-development-systems",
      noteKey: "relevants.agentic-systems.app-development-systems",
    },
    {
      type: "case",
      slug: "retail-support-bot",
      noteKey: "relevants.agentic-systems.retail-support-bot",
    },
    {
      type: "service",
      slug: "software-development",
      noteKey: "relevants.agentic-systems.software-development",
    },
  ],
};
