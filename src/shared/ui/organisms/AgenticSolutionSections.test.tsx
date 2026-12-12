import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { agenticSystems } from "@/entities/solution/model/fixtures/agentic-systems";
import { astroDicts } from "@/shared/i18n/dict";
import { createT } from "@/shared/i18n/t";
import { AgenticControlSection } from "./AgenticControlSection";
import { AgenticCycleSection } from "./AgenticCycleSection";
import { AgenticFitSection } from "./AgenticFitSection";
import { AgenticScenariosSection } from "./AgenticScenariosSection";
import { AgenticTimelineSection } from "./AgenticTimelineSection";

const tRu = createT("ru", astroDicts);
const tEn = createT("en", astroDicts);

describe("блоки страницы агентных систем", () => {
  it("показывает общий цикл, три сценария и линию возврата к планированию", () => {
    const { container } = render(
      <>
        <AgenticCycleSection
          lang="ru"
          title="solutions.agentic-systems.cycle.title"
          subtitle="solutions.agentic-systems.cycle.subtitle"
          steps={agenticSystems.cycleSteps ?? []}
        />
        <AgenticScenariosSection
          lang="ru"
          title="solutions.agentic-systems.scenarios.title"
          subtitle="solutions.agentic-systems.scenarios.subtitle"
          items={agenticSystems.features ?? []}
          imageSources={["/scene-a.svg", "/scene-b.svg", "/scene-c.svg"]}
        />
      </>,
    );

    const cycleList = screen
      .getByRole("heading", { name: tRu("solutions.agentic-systems.cycle.title") })
      .closest("section")
      ?.querySelector("ol");
    expect(cycleList?.querySelectorAll(":scope > li")).toHaveLength(5);
    expect(screen.getByText(tRu("solutions.agentic-systems.cycle.feedback"))).toBeInTheDocument();
    expect(container.querySelector("path[d*='H 900']")).toHaveAttribute("marker-end");

    const scenarios = screen
      .getByRole("heading", { name: tRu("solutions.agentic-systems.scenarios.title") })
      .closest("section");
    expect(scenarios?.querySelectorAll("ol > li")).toHaveLength(3);
    expect(scenarios?.querySelectorAll("img")).toHaveLength(3);
    expect(scenarios?.querySelectorAll("li")).toHaveLength(12);
  });

  it("показывает в макете исполнителя шага, источник данных и передачу человеку", () => {
    render(<AgenticControlSection lang="ru" />);

    const demo = screen.getByRole("region", {
      name: tRu("solutions.agentic-systems.control.demoLabel"),
    });
    expect(
      within(demo).getByText(tRu("solutions.agentic-systems.control.pending")),
    ).toBeInTheDocument();
    expect(within(demo).getAllByText("Агент")).toHaveLength(2);
    expect(
      within(demo).getByText(tRu("solutions.agentic-systems.control.sources.0")),
    ).toBeInTheDocument();
    expect(
      within(demo).getByText(tRu("solutions.agentic-systems.control.handoffTitle")),
    ).toBeInTheDocument();
    expect(
      within(demo).getByText(tRu("solutions.agentic-systems.control.nextStep")),
    ).toBeInTheDocument();
    expect(
      screen.getByText(tRu("solutions.agentic-systems.control.disclaimer")),
    ).toBeInTheDocument();
  });

  it("разделяет готовность процесса на две подписанные группы и даёт CTA", () => {
    render(
      <AgenticFitSection
        lang="ru"
        items={agenticSystems.fitItems ?? []}
        contactHref="/ru/contacts/"
      />,
    );

    expect(
      screen.getByRole("heading", { name: tRu("solutions.agentic-systems.fit.readyTitle") }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: tRu("solutions.agentic-systems.fit.prepareTitle") }),
    ).toBeInTheDocument();
    expect(screen.getByText(tRu("solutions.agentic-systems.fit.nextStep"))).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: tRu("solutions.agentic-systems.fit.cta") }),
    ).toHaveAttribute("href", "/ru/contacts/");
  });

  it("локализует длительность, границы и условия старта всех этапов на RU и EN", () => {
    const { rerender } = render(
      <AgenticTimelineSection lang="ru" stages={agenticSystems.timelineStages ?? []} />,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
    expect(screen.getByText("1–2 недели")).toBeInTheDocument();
    expect(
      screen.getByText(tRu("solutions.agentic-systems.timeline.prototype.limit")),
    ).toBeInTheDocument();
    expect(
      screen.getByText(tRu("solutions.agentic-systems.timeline.implementation.start")),
    ).toBeInTheDocument();
    expect(screen.getByText(tRu("solutions.agentic-systems.timeline.note"))).toBeInTheDocument();

    rerender(<AgenticTimelineSection lang="en" stages={agenticSystems.timelineStages ?? []} />);
    expect(screen.getByText("1–2 weeks")).toBeInTheDocument();
    expect(
      screen.getByText(tEn("solutions.agentic-systems.timeline.prototype.limit")),
    ).toBeInTheDocument();
    expect(
      screen.getByText(tEn("solutions.agentic-systems.timeline.implementation.start")),
    ).toBeInTheDocument();
    expect(screen.getByText(tEn("solutions.agentic-systems.timeline.note"))).toBeInTheDocument();
  });
});
