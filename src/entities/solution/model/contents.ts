import type { Solution } from "./solutions";

export type SolutionContentsLabel =
  | "solutionPage.contentsOffer"
  | "solutionPage.contentsDescription"
  | "solutionPage.contentsScope"
  | "solutionPage.contentsFeatures"
  | "solutionPage.contentsProcess"
  | "solutionPage.contentsFit"
  | "solutionPage.contentsNiches"
  | "solutionPage.contentsBusinessTasks"
  | "solutionPage.contentsPrecedents"
  | "solutionPage.contentsTechnology"
  | "solutionPage.contentsShowcase"
  | "solutionPage.contentsReferences"
  | "solutionPage.contentsRelated"
  | "solutionPage.contentsCalculator"
  | "solutionPage.contentsFaq"
  | "solutionPage.contentsContact";

export type SolutionContentsGroupLabel =
  | "solutionPage.contentsGroupSolution"
  | "solutionPage.contentsGroupDelivery"
  | "solutionPage.contentsGroupNext";

export type SolutionContentsEntry =
  | {
      type: "fixed";
      href: `#${string}`;
      label: SolutionContentsLabel;
    }
  | {
      type: "detail";
      href: `#solution-detail-${number}`;
      label: NonNullable<Solution["sections"]>[number]["title"];
    };

export interface SolutionContentsGroup {
  label: SolutionContentsGroupLabel;
  entries: SolutionContentsEntry[];
}

/** Build visible wayfinding from the same typed fields that compose the page. */
export function getSolutionContents(solution: Solution): SolutionContentsGroup[] {
  const groups: SolutionContentsGroup[] = [
    {
      label: "solutionPage.contentsGroupSolution",
      entries: [{ type: "fixed", href: "#offer", label: "solutionPage.contentsOffer" }],
    },
    { label: "solutionPage.contentsGroupDelivery", entries: [] },
    { label: "solutionPage.contentsGroupNext", entries: [] },
  ];
  const [solutionGroup, deliveryGroup, nextGroup] = groups;

  if (solution.deliverables?.length) {
    solutionGroup.entries.push({
      type: "fixed",
      href: "#deliverables",
      label: "solutionPage.contentsScope",
    });
  }
  solutionGroup.entries.push({
    type: "fixed",
    href: "#description",
    label: "solutionPage.contentsDescription",
  });
  if (solution.features?.length) {
    solutionGroup.entries.push({
      type: "fixed",
      href: "#features",
      label: "solutionPage.contentsFeatures",
    });
  }
  if (solution.fitItems?.length) {
    solutionGroup.entries.push({ type: "fixed", href: "#fit", label: "solutionPage.contentsFit" });
  }
  if (solution.niches?.length) {
    solutionGroup.entries.push({
      type: "fixed",
      href: "#niches",
      label: "solutionPage.contentsNiches",
    });
  }
  if (solution.businessCategories?.length) {
    solutionGroup.entries.push({
      type: "fixed",
      href: "#categories",
      label: "solutionPage.contentsBusinessTasks",
    });
  }

  if (solution.processSteps?.length) {
    deliveryGroup.entries.push({
      type: "fixed",
      href: "#process",
      label: "solutionPage.contentsProcess",
    });
  }
  solution.sections?.forEach((section, index) => {
    deliveryGroup.entries.push({
      type: "detail",
      href: `#solution-detail-${index}`,
      label: section.title,
    });
  });
  if (solution.technologies?.length) {
    deliveryGroup.entries.push({
      type: "fixed",
      href: "#technologies",
      label: "solutionPage.contentsTechnology",
    });
  }
  if (solution.referencesNote) {
    deliveryGroup.entries.push({
      type: "fixed",
      href: "#references",
      label: "solutionPage.contentsReferences",
    });
  }
  if (solution.showcase) {
    deliveryGroup.entries.push({
      type: "fixed",
      href: "#showcase",
      label: "solutionPage.contentsShowcase",
    });
  }

  if (solution.precedents?.length) {
    nextGroup.entries.push({
      type: "fixed",
      href: "#precedents",
      label: "solutionPage.contentsPrecedents",
    });
  }
  if (solution.relevants?.length) {
    nextGroup.entries.push({
      type: "fixed",
      href: "#related",
      label: "solutionPage.contentsRelated",
    });
  }
  if (solution.calculator) {
    nextGroup.entries.push({
      type: "fixed",
      href: "#calculator",
      label: "solutionPage.contentsCalculator",
    });
  }
  if (solution.faqItems?.length) {
    nextGroup.entries.push({ type: "fixed", href: "#faq", label: "solutionPage.contentsFaq" });
  }
  nextGroup.entries.push({
    type: "fixed",
    href: "#contact",
    label: "solutionPage.contentsContact",
  });

  return groups.filter((group) => group.entries.length > 0);
}
