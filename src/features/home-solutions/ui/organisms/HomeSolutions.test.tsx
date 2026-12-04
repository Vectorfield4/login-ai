import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import type { Solution } from "@/entities/solution";
import { astroDicts } from "@/shared/i18n/dict";
import { createT } from "@/shared/i18n/t";
import { HomeSolutions } from "./HomeSolutions";

const t = createT("ru", astroDicts);

function solution(overrides: Partial<Solution> & { slug: string }): Solution {
  return {
    navTitle: `solutions.${overrides.slug}.navTitle`,
    title: `solutions.${overrides.slug}.title`,
    tagline: `solutions.${overrides.slug}.tagline`,
    description: `solutions.${overrides.slug}.description`,
    audiences: ["audiences.manufacturers"],
    tags: ["technologies.agentic"],
    ...overrides,
  };
}

const solutions: Solution[] = [
  solution({
    slug: "agentic-systems",
    audiences: ["audiences.manufacturers"],
    tags: ["technologies.agentic"],
  }),
  solution({
    slug: "medical-clinics",
    audiences: ["audiences.clinics"],
    tags: ["technologies.llm"],
  }),
  solution({
    slug: "content-pipeline",
    audiences: ["audiences.manufacturers"],
    tags: ["capabilities.content"],
  }),
  solution({
    slug: "video-generation",
    audiences: ["audiences.manufacturers"],
    tags: ["technologies.video"],
  }),
];

const href = (slug: string) => `/ru/solutions/${slug}/`;

function solutionLinks(): string[] {
  return screen
    .queryAllByRole("link")
    .map((el) => el.getAttribute("href") ?? "")
    .filter((value) => value.startsWith("/ru/solutions/"));
}

const audienceSelect = () =>
  screen.getByRole("combobox", { name: t("home.filters.audienceLabel") });

const technologySelect = () =>
  screen.getByRole("combobox", { name: t("home.filters.technologyLabel") });

describe("HomeSolutions", () => {
  it("по умолчанию рендерит все решения", () => {
    render(<HomeSolutions solutions={solutions} lang="ru" />);
    expect(solutionLinks()).toEqual(
      expect.arrayContaining([
        href("agentic-systems"),
        href("medical-clinics"),
        href("content-pipeline"),
        href("video-generation"),
      ]),
    );
  });

  it("фильтрует по аудитории", async () => {
    const user = userEvent.setup();
    render(<HomeSolutions solutions={solutions} lang="ru" />);

    await user.selectOptions(audienceSelect(), "audiences.clinics");

    expect(solutionLinks()).toEqual([href("medical-clinics")]);
  });

  it("фильтрует по технологии", async () => {
    const user = userEvent.setup();
    render(<HomeSolutions solutions={solutions} lang="ru" />);

    await user.selectOptions(technologySelect(), "technologies.llm");

    expect(solutionLinks()).toEqual([href("medical-clinics")]);
  });

  it("фильтр «генерация контента» показывает content-решение", async () => {
    const user = userEvent.setup();
    render(<HomeSolutions solutions={solutions} lang="ru" />);

    await user.selectOptions(technologySelect(), "capabilities.content");

    expect(solutionLinks()).toEqual([href("content-pipeline")]);
  });

  it("фильтр «видео-инференс» показывает video-решение", async () => {
    const user = userEvent.setup();
    render(<HomeSolutions solutions={solutions} lang="ru" />);

    await user.selectOptions(technologySelect(), "technologies.video");

    expect(solutionLinks()).toEqual([href("video-generation")]);
  });

  it("пустой результат комбинации фильтров показывает empty-сообщение", async () => {
    const user = userEvent.setup();
    render(<HomeSolutions solutions={solutions} lang="ru" />);

    await user.selectOptions(audienceSelect(), "audiences.clinics");
    await user.selectOptions(technologySelect(), "technologies.agentic");

    expect(screen.getByText(t("home.filters.empty"))).toBeInTheDocument();
    expect(solutionLinks()).toEqual([]);
  });
});
