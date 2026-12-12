import { describe, expect, it } from "vitest";
import { getSolutionContents } from "./contents";
import { solutions } from "./fixtures";
import type { SolutionSectionType } from "./solutions";

const types: SolutionSectionType[] = [
  "impact",
  "workflow",
  "readiness",
  "controls",
  "scope",
  "capability",
];
const solutionTypes = new Set<SolutionSectionType>(["impact", "scope", "capability"]);

describe("solution section semantics", () => {
  it("renders an example of every type and places each contents link in its mapped group", () => {
    const seenTypes = new Set<SolutionSectionType>();

    for (const solution of solutions) {
      const groups = getSolutionContents(solution);
      const solutionEntries = groups.find(
        (group) => group.label === "solutionPage.contentsGroupSolution",
      )?.entries;
      const deliveryEntries = groups.find(
        (group) => group.label === "solutionPage.contentsGroupDelivery",
      )?.entries;

      for (const [index, section] of (solution.sections ?? []).entries()) {
        seenTypes.add(section.type);
        const href = `#solution-detail-${index}`;
        const groupEntries = solutionTypes.has(section.type) ? solutionEntries : deliveryEntries;
        expect(
          groupEntries?.some((entry) => entry.href === href),
          `${solution.slug}: ${href}`,
        ).toBe(true);
      }
    }

    expect([...seenTypes].sort()).toEqual([...types].sort());
  });
});
