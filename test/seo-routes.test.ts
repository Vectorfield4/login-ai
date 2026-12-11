import { describe, expect, it } from "vitest";
import { solutions } from "@/entities/solution/model/fixtures";
import {
  BRAND,
  formatDocTitle,
  getRouteMeta,
  resolveOgType,
  resolvePageMeta,
  truncateMetaText,
} from "@/shared/data/seo";
import { astroDicts } from "@/shared/i18n/dict";
import { createT } from "@/shared/i18n/t";

/**
 * Route to head-text mapping. `test/schema.test.ts` covers schema type
 * classification; the title/description resolution here was unguarded, so a
 * wrong key shipped a broken `<title>`.
 */
describe("route → meta", () => {
  it("индексы и служебные страницы", () => {
    expect(getRouteMeta("/").titleKey).toBe("home.metaTitle");
    expect(getRouteMeta("/services").titleKey).toBe("servicesPage.title");
    expect(getRouteMeta("/cases").titleKey).toBe("casesPage.title");
    expect(getRouteMeta("/solutions").titleKey).toBe("solutionsPage.title");
    expect(getRouteMeta("/investors").titleKey).toBe("investorsPage.title");
    expect(getRouteMeta("/team").titleKey).toBe("teamPage.title");
    expect(getRouteMeta("/news").titleKey).toBe("newsPage.title");
    expect(getRouteMeta("/contacts").titleKey).toBe("contactsPage.title");
  });

  it("направление услуг резолвится из servicesDirections", () => {
    expect(getRouteMeta("/services/direction/agents").titleKey).toBe(
      "servicesDirections.agents.title",
    );
    expect(getRouteMeta("/services/direction/agents").descriptionKey).toBe(
      "servicesDirections.agents.subtitle",
    );
  });

  it("группа услуг резолвится из servicesGroups", () => {
    expect(getRouteMeta("/services/group/ml").titleKey).toBe("servicesGroups.ml.title");
    expect(getRouteMeta("/services/group/ml").descriptionKey).toBe("servicesGroups.ml.subtitle");
  });

  it("детальные страницы берут ключи сущности", () => {
    expect(getRouteMeta("/services/software-development").titleKey).toBe(
      "services.software-development.title",
    );
    expect(getRouteMeta("/solutions/computer-vision").titleKey).toBe(
      "solutions.computer-vision.title",
    );
    expect(getRouteMeta("/cases/quality-vision-line").titleKey).toBe(
      "cases.quality-vision-line.title",
    );
  });

  it("неизвестный слаг → fallback секции или home", () => {
    expect(getRouteMeta("/services/nope").titleKey).toBe("servicesPage.title");
    expect(getRouteMeta("/solutions/nope").titleKey).toBe("home.metaTitle");
    expect(getRouteMeta("/unknown").titleKey).toBe("home.metaTitle");
  });

  it("trailing slash нормализуется", () => {
    expect(getRouteMeta("/cases/").titleKey).toBe("casesPage.title");
    expect(getRouteMeta("/services/group/ml/").titleKey).toBe("servicesGroups.ml.title");
  });
});

describe("resolvePageMeta", () => {
  it("форматирует title с брендом и заполняет description", () => {
    const meta = resolvePageMeta("ru", "/services/software-development");
    expect(meta.title).toContain(BRAND);
    expect(meta.title).not.toBe("");
    expect(meta.description.length).toBeGreaterThan(0);
  });

  it("contacts без ogDescriptionKey отдаёт description", () => {
    const meta = resolvePageMeta("ru", "/contacts");
    expect(meta.ogDescription).toBe(meta.description);
  });

  it("EN отдаёт английские строки", () => {
    const ru = resolvePageMeta("ru", "/cases");
    const en = resolvePageMeta("en", "/cases");
    expect(ru.description).not.toBe(en.description);
  });
});

describe("published solution metadata", () => {
  const published = solutions.filter((solution) => solution.draft !== true);

  it("RU и EN разрешают уникальные метаданные из полей каждого решения", () => {
    for (const lang of ["ru", "en"] as const) {
      const t = createT(lang, astroDicts);
      const pages = published.map((solution) => {
        const path = `/solutions/${solution.slug}`;
        const route = getRouteMeta(path);
        const meta = resolvePageMeta(lang, path);
        expect(route.titleKey).toBe(solution.title);
        expect(route.descriptionKey).toBe(solution.description);
        expect(meta.title).toBe(formatDocTitle(t(solution.title)));
        expect(meta.description).toBe(t(solution.description));
        expect(truncateMetaText(meta.description, 155).length).toBeLessThanOrEqual(155);
        expect(truncateMetaText(meta.ogDescription, 125).length).toBeLessThanOrEqual(125);
        return meta;
      });

      expect(new Set(pages.map((meta) => meta.title)).size, `${lang}: уникальные title`).toBe(
        pages.length,
      );
      expect(
        new Set(pages.map((meta) => meta.description)).size,
        `${lang}: уникальные description`,
      ).toBe(pages.length);
    }
  });
});

describe("technical SEO routes", () => {
  it("RU и EN различают услугу AI governance и обзорную страницу группы", () => {
    for (const lang of ["ru", "en"] as const) {
      const service = resolvePageMeta(lang, "/services/ai-governance-compliance");
      const group = resolvePageMeta(lang, "/services/group/governance");

      expect(service.title).not.toBe(group.title);
      expect(service.title).toContain("Login AI");
      expect(group.title).toContain("Login AI");
    }
  });

  it("назначает article только публикациям и страницам кейсов", () => {
    expect(resolveOgType("/")).toBe("website");
    expect(resolveOgType("/services")).toBe("website");
    expect(resolveOgType("/services/ai-governance-compliance")).toBe("website");
    expect(resolveOgType("/solutions/computer-vision")).toBe("website");
    expect(resolveOgType("/news/example")).toBe("article");
    expect(resolveOgType("/cases/example")).toBe("article");
  });
});
