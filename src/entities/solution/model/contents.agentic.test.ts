import { describe, expect, it } from "vitest";
import { getSolutionContents } from "./contents";
import { solutions } from "./fixtures";
import { agenticSystems } from "./fixtures/agentic-systems";

describe("содержание решения об агентных системах", () => {
  it("следует порядку секций и ведёт на все новые якоря", () => {
    const groups = getSolutionContents(agenticSystems);
    const anchors = groups.flatMap((group) => group.entries.map((entry) => entry.href));

    expect(anchors).toEqual([
      "#offer",
      "#agentic-cycle",
      "#agentic-scenarios",
      "#agentic-control",
      "#fit",
      "#precedents",
      "#agentic-timeline",
      "#deliverables",
      "#related-articles",
      "#related",
      "#calculator",
      "#faq",
      "#contact",
    ]);
  });

  it("не добавляет агентные секции к другим решениям", () => {
    const otherSolution = solutions.find((solution) => solution.slug !== agenticSystems.slug);
    if (!otherSolution) throw new Error("Тестовое решение не найдено");

    const anchors = getSolutionContents(otherSolution).flatMap((group) =>
      group.entries.map((entry) => entry.href),
    );
    expect(anchors).toContain("#description");
    expect(anchors).not.toContain("#agentic-cycle");
    expect(anchors).not.toContain("#agentic-timeline");
  });
});
