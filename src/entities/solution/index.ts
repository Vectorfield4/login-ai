export { solutionsEn, solutionsRu } from "./i18n";
export { getSolutionContents } from "./model/contents";
export { solutions } from "./model/fixtures";
export { getSolutionBySlug, getSolutions } from "./model/getters";
export type {
  BusinessCategory,
  Solution,
  SolutionCycleStep,
  SolutionFeature,
  SolutionSection,
  SolutionSectionType,
  SolutionTag,
  SolutionTimelineStage,
  Technology,
} from "./model/solutions";
export { SolutionCard } from "./ui/organisms/SolutionCard";
export { SolutionContentsIndex } from "./ui/organisms/SolutionContentsIndex";
export { SolutionOfferSection } from "./ui/organisms/SolutionOfferSection";
export { SolutionsCatalog } from "./ui/organisms/SolutionsCatalog";
