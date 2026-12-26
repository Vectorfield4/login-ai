import type { Service } from "../services";
import { highloadBackend } from "./highload-backend";

export const tradingSoftware: Service = {
  slug: "trading-software",
  group: "engineering",
  icon: "insights",
  navTitle: "services.trading-software.navTitle",
  title: "services.trading-software.title",
  tagline: "services.trading-software.tagline",
  description: "services.trading-software.description",
  // The execution service uses the same engineering team and rates as the backend offer.
  price: highloadBackend.price,
  calculator: highloadBackend.calculator,
  ctaBanner: {
    title: "services.trading-software.ctaBanner.title",
    text: "services.trading-software.ctaBanner.text",
    buttonLabel: "services.trading-software.ctaBanner.buttonLabel",
  },
  features: [
    {
      title: "services.trading-software.features.0.title",
      text: "services.trading-software.features.0.text",
    },
    {
      title: "services.trading-software.features.1.title",
      text: "services.trading-software.features.1.text",
    },
    {
      title: "services.trading-software.features.2.title",
      text: "services.trading-software.features.2.text",
    },
    {
      title: "services.trading-software.features.3.title",
      text: "services.trading-software.features.3.text",
    },
  ],
  processSteps: [
    {
      title: "services.trading-software.processSteps.0.title",
      text: "services.trading-software.processSteps.0.text",
      processType: "requirements",
    },
    {
      title: "services.trading-software.processSteps.1.title",
      text: "services.trading-software.processSteps.1.text",
      processType: "data-processing",
    },
    {
      title: "services.trading-software.processSteps.2.title",
      text: "services.trading-software.processSteps.2.text",
      processType: "testing",
    },
    {
      title: "services.trading-software.processSteps.3.title",
      text: "services.trading-software.processSteps.3.text",
      processType: "deployment",
    },
  ],
  fitItems: [
    {
      title: "services.trading-software.fitItems.0.title",
      text: "services.trading-software.fitItems.0.text",
      positive: true,
    },
    {
      title: "services.trading-software.fitItems.1.title",
      text: "services.trading-software.fitItems.1.text",
      positive: true,
    },
    {
      title: "services.trading-software.fitItems.2.title",
      text: "services.trading-software.fitItems.2.text",
      positive: false,
    },
    {
      title: "services.trading-software.fitItems.3.title",
      text: "services.trading-software.fitItems.3.text",
      positive: false,
    },
  ],
  deliverables: [
    {
      title: "services.trading-software.deliverables.0.title",
      text: "services.trading-software.deliverables.0.text",
    },
    {
      title: "services.trading-software.deliverables.1.title",
      text: "services.trading-software.deliverables.1.text",
    },
    {
      title: "services.trading-software.deliverables.2.title",
      text: "services.trading-software.deliverables.2.text",
    },
  ],
  scope: [
    {
      title: "services.trading-software.scope.0.title",
      text: "services.trading-software.scope.0.text",
    },
    {
      title: "services.trading-software.scope.1.title",
      text: "services.trading-software.scope.1.text",
    },
    {
      title: "services.trading-software.scope.2.title",
      text: "services.trading-software.scope.2.text",
    },
  ],
  mechanism: [
    {
      title: "services.trading-software.mechanism.0.title",
      text: "services.trading-software.mechanism.0.text",
    },
    {
      title: "services.trading-software.mechanism.1.title",
      text: "services.trading-software.mechanism.1.text",
    },
    {
      title: "services.trading-software.mechanism.2.title",
      text: "services.trading-software.mechanism.2.text",
    },
  ],
  tradeoffs: [
    {
      title: "services.trading-software.tradeoffs.0.title",
      text: "services.trading-software.tradeoffs.0.text",
    },
    {
      title: "services.trading-software.tradeoffs.1.title",
      text: "services.trading-software.tradeoffs.1.text",
    },
    {
      title: "services.trading-software.tradeoffs.2.title",
      text: "services.trading-software.tradeoffs.2.text",
    },
  ],
  techStack: [
    {
      subtitle: "services.trading-software.techStack.0.subtitle",
      description: "services.trading-software.techStack.0.description",
      technologies: [
        {
          id: "rust",
          name: "Rust",
          glossary: "services.trading-software.techStack.0.technologies.0.glossary",
        },
        {
          id: "python",
          name: "Python",
          glossary: "services.trading-software.techStack.0.technologies.1.glossary",
        },
      ],
    },
    {
      subtitle: "services.trading-software.techStack.1.subtitle",
      description: "services.trading-software.techStack.1.description",
      technologies: [
        {
          id: "typescript",
          name: "TypeScript",
          glossary: "services.trading-software.techStack.1.technologies.0.glossary",
        },
      ],
    },
  ],
  faqItems: [
    {
      question: "services.trading-software.faqItems.0.question",
      answer: "services.trading-software.faqItems.0.answer",
    },
    {
      question: "services.trading-software.faqItems.1.question",
      answer: "services.trading-software.faqItems.1.answer",
    },
    {
      question: "services.trading-software.faqItems.2.question",
      answer: "services.trading-software.faqItems.2.answer",
    },
    {
      question: "services.trading-software.faqItems.3.question",
      answer: "services.trading-software.faqItems.3.answer",
    },
    {
      question: "services.trading-software.faqItems.4.question",
      answer: "services.trading-software.faqItems.4.answer",
    },
  ],
  relevants: [
    { type: "service", slug: "highload-backend" },
    { type: "service", slug: "data-engineering" },
    { type: "service", slug: "mlops-platforms" },
    { type: "solution", slug: "app-development-systems" },
  ],
};
