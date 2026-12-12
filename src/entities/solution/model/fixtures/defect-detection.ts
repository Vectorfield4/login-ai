import type { Solution } from "../solutions";

export const defectDetection: Solution = {
  slug: "defect-detection",
  updatedAt: "2026-10-29",
  navTitle: "solutions.defect-detection.navTitle",
  title: "solutions.defect-detection.title",
  tagline: "solutions.defect-detection.tagline",
  description: "solutions.defect-detection.description",
  price: { amount: 1800000, unit: "project" },
  packages: [
    { name: "pricing.packages.pilot", amount: 600000 },
    { name: "pricing.packages.implementation", amount: 1800000, from: true },
    { name: "pricing.packages.platform", amount: 4000000, from: true },
  ],
  ctaBanner: {
    title: "solutions.defect-detection.ctaBanner.title",
    text: "solutions.defect-detection.ctaBanner.text",
    buttonLabel: "solutions.defect-detection.ctaBanner.buttonLabel",
  },
  audiences: ["audiences.businessOwners", "audiences.manufacturers"],
  tags: ["technologies.computerVision"],
  features: [
    {
      title: "solutions.defect-detection.features.0.title",
      text: "solutions.defect-detection.features.0.text",
    },
    {
      title: "solutions.defect-detection.features.1.title",
      text: "solutions.defect-detection.features.1.text",
    },
    {
      title: "solutions.defect-detection.features.2.title",
      text: "solutions.defect-detection.features.2.text",
    },
    {
      title: "solutions.defect-detection.features.3.title",
      text: "solutions.defect-detection.features.3.text",
    },
  ],
  processSteps: [
    {
      title: "solutions.defect-detection.processSteps.0.title",
      text: "solutions.defect-detection.processSteps.0.text",
      processType: "requirements",
    },
    {
      title: "solutions.defect-detection.processSteps.1.title",
      text: "solutions.defect-detection.processSteps.1.text",
      processType: "prototyping",
    },
    {
      title: "solutions.defect-detection.processSteps.2.title",
      text: "solutions.defect-detection.processSteps.2.text",
      processType: "integration",
    },
    {
      title: "solutions.defect-detection.processSteps.3.title",
      text: "solutions.defect-detection.processSteps.3.text",
      processType: "deployment",
    },
  ],
  fitItems: [
    {
      title: "solutions.defect-detection.fitItems.0.title",
      text: "solutions.defect-detection.fitItems.0.text",
      positive: true,
    },
    {
      title: "solutions.defect-detection.fitItems.1.title",
      text: "solutions.defect-detection.fitItems.1.text",
      positive: true,
    },
    {
      title: "solutions.defect-detection.fitItems.2.title",
      text: "solutions.defect-detection.fitItems.2.text",
      positive: false,
    },
  ],
  precedents: [
    {
      title: "solutions.defect-detection.precedents.0.title",
      text: "solutions.defect-detection.precedents.0.text",
      metricValue: "solutions.defect-detection.precedents.0.metricValue",
      metricLabel: "solutions.defect-detection.precedents.0.metricLabel",
    },
  ],
  faqItems: [
    {
      question: "solutions.defect-detection.faqItems.0.question",
      answer: "solutions.defect-detection.faqItems.0.answer",
    },
    {
      question: "solutions.defect-detection.faqItems.1.question",
      answer: "solutions.defect-detection.faqItems.1.answer",
    },
    {
      question: "solutions.defect-detection.faqItems.2.question",
      answer: "solutions.defect-detection.faqItems.2.answer",
    },
    {
      question: "solutions.defect-detection.faqItems.3.question",
      answer: "solutions.defect-detection.faqItems.3.answer",
    },
  ],
  sections: [
    {
      title: "solutions.defect-detection.sections.0.title",
      type: "controls",
      items: [
        "solutions.defect-detection.sections.0.items.0",
        "solutions.defect-detection.sections.0.items.1",
        "solutions.defect-detection.sections.0.items.2",
        "solutions.defect-detection.sections.0.items.3",
      ],
    },
    {
      title: "solutions.defect-detection.sections.1.title",
      type: "scope",
      items: [
        "solutions.defect-detection.sections.1.items.0",
        "solutions.defect-detection.sections.1.items.1",
        "solutions.defect-detection.sections.1.items.2",
      ],
    },
  ],
  technologies: [
    {
      title: "solutions.defect-detection.technologies.0.title",
      text: "solutions.defect-detection.technologies.0.text",
    },
    {
      title: "solutions.defect-detection.technologies.1.title",
      text: "solutions.defect-detection.technologies.1.text",
    },
    {
      title: "solutions.defect-detection.technologies.2.title",
      text: "solutions.defect-detection.technologies.2.text",
    },
  ],
  businessCategories: [
    {
      title: "solutions.defect-detection.businessCategories.0.title",
      text: "solutions.defect-detection.businessCategories.0.text",
    },
    {
      title: "solutions.defect-detection.businessCategories.1.title",
      text: "solutions.defect-detection.businessCategories.1.text",
    },
    {
      title: "solutions.defect-detection.businessCategories.2.title",
      text: "solutions.defect-detection.businessCategories.2.text",
    },
  ],
  deliverables: [
    {
      title: "solutions.defect-detection.deliverables.0.title",
      text: "solutions.defect-detection.deliverables.0.text",
    },
    {
      title: "solutions.defect-detection.deliverables.1.title",
      text: "solutions.defect-detection.deliverables.1.text",
    },
    {
      title: "solutions.defect-detection.deliverables.2.title",
      text: "solutions.defect-detection.deliverables.2.text",
    },
    {
      title: "solutions.defect-detection.deliverables.3.title",
      text: "solutions.defect-detection.deliverables.3.text",
    },
  ],
  niches: ["audiences.businessOwners", "audiences.manufacturers"],
  relevants: [
    {
      type: "service",
      slug: "computer-vision-systems",
      noteKey: "relevants.defect-detection.computer-vision-systems",
    },
    {
      type: "service",
      slug: "document-processing",
      noteKey: "relevants.defect-detection.document-processing",
    },
    {
      type: "case",
      slug: "cv-acceptance-control",
      noteKey: "relevants.defect-detection.cv-acceptance-control",
    },
  ],
};
