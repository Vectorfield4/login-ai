import { describe, expect, it } from "vitest";
import { getServices } from "@/entities/service";
import { getSolutions } from "@/entities/solution";
import { estimate, initialState } from "@/features/calculator";
import { SCHEMA_TYPE } from "@/shared/data/schema";
import { resolveSchemaOrg } from "@/shared/data/seo";
import { astroDicts } from "@/shared/i18n/dict";
import { createT } from "@/shared/i18n/t";
import type { PriceUnit } from "@/shared/types/content";

const UNITS: PriceUnit[] = ["project", "program", "month", "language"];

/** Первый узел схемы с данным `@type`. */
function findByType(schemas: object[], type: string): Record<string, unknown> | undefined {
  return schemas.find((schema) => (schema as { "@type"?: string })["@type"] === type) as
    | Record<string, unknown>
    | undefined;
}

describe("pricing: порог у каждой услуги", () => {
  it("price задан, сумма положительна, единица из списка", () => {
    for (const service of getServices()) {
      const price = service.price;
      expect(price, `${service.slug}: нет price`).toBeDefined();
      if (!price) continue;
      expect(price.amount, `${service.slug}.price.amount`).toBeGreaterThan(0);
      expect(UNITS, `${service.slug}.price.unit`).toContain(price.unit);
    }
  });

  it("порог услуги отдаётся как минимальная цена предложения в RUB", () => {
    const service = getServices()[0];
    const canonical = `https://loginai.ru/ru/services/${service.slug}/`;
    const schemas = resolveSchemaOrg("ru", `/services/${service.slug}`, canonical);
    const entity = findByType(schemas, SCHEMA_TYPE.service);
    const offer = entity?.offers as Record<string, unknown> | undefined;
    const price = offer?.priceSpecification as Record<string, unknown> | undefined;
    expect(offer?.["@type"]).toBe(SCHEMA_TYPE.offer);
    expect(price?.priceCurrency).toBe("RUB");
    expect(price?.minPrice).toBe(service.price?.amount);
  });
});

describe("amoCRM analytics add-ons", () => {
  it("starts at 350,000 and prices optional work independently", () => {
    const service = getServices().find((item) => item.slug === "ai-amocrm-integration");
    expect(service?.calculator).toBeDefined();
    if (!service?.calculator) return;

    const spec = service.calculator;
    const base = initialState(spec);
    const calculate = (state: typeof base) =>
      estimate(
        spec,
        state,
        () => undefined,
        () => undefined,
      );
    expect(calculate(base).firstPeriod.low).toBe(350000);

    const options = [
      ["dealAnalytics", 50000],
      ["dialogAnalytics", 80000],
      ["salesScripts", 30000],
    ] as const;
    for (const [field, amount] of options) {
      expect(base[field]).toBe(false);
      expect(calculate({ ...base, [field]: true }).firstPeriod.low).toBe(350000 + amount);
    }
    expect(calculate({ ...base, pipelines: 3, scenarios: 4 }).firstPeriod.low).toBe(425000);
  });
});

describe("pricing: порог и пакеты у каждого решения", () => {
  it("price задан, пакетов три, порог равен пакету «Внедрение»", () => {
    for (const solution of getSolutions()) {
      const price = solution.price;
      expect(price, `${solution.slug}: нет price`).toBeDefined();
      if (!price) continue;
      expect(price.amount).toBeGreaterThan(0);
      expect(UNITS).toContain(price.unit);

      const packages = solution.packages ?? [];
      expect(packages, `${solution.slug}: пакетов не три`).toHaveLength(3);
      const amounts = packages.map((pkg) => pkg.amount);
      for (const amount of amounts) expect(amount).toBeGreaterThan(0);
      // Порядок пакетов: Пилот, Внедрение, Платформа.
      expect(amounts[1], `${solution.slug}: порог ≠ пакету «Внедрение»`).toBe(price.amount);
      for (const pkg of packages) {
        expect(pkg.name, `${solution.slug}: имя пакета не ключ pricing`).toMatch(
          /^pricing\.packages\.\S+$/,
        );
      }
    }
  });

  it("пакеты решения размечаются отдельными предложениями с честными ценами", () => {
    const solution = getSolutions()[0];
    const t = createT("ru", astroDicts);
    const canonical = `https://loginai.ru/ru/solutions/${solution.slug}/`;
    const schemas = resolveSchemaOrg("ru", `/solutions/${solution.slug}`, canonical);
    const entity = findByType(schemas, SCHEMA_TYPE.service);
    const offers = entity?.offers as Record<string, unknown>[] | undefined;
    expect(offers).toHaveLength(solution.packages?.length ?? 0);
    for (const [index, pkg] of (solution.packages ?? []).entries()) {
      const offer = offers?.[index];
      const price = offer?.priceSpecification as Record<string, unknown> | undefined;
      expect(offer?.["@type"]).toBe(SCHEMA_TYPE.offer);
      expect(offer?.name).toBe(t(pkg.name));
      expect(price?.priceCurrency).toBe("RUB");
      expect(pkg.from ? price?.minPrice : price?.price).toBe(pkg.amount);
    }
  });

  it("дефолтная смета совпадает с порогом «от»", () => {
    const mismatches: { slug: string; actual: unknown; expected: unknown }[] = [];
    for (const solution of getSolutions()) {
      const spec = solution.calculator;
      const price = solution.price;
      if (!spec || !price) continue;
      const result = estimate(
        spec,
        initialState(spec),
        () => undefined,
        () => undefined,
      );
      const expected = { low: price.amount, high: price.amount };
      if (result.firstPeriod.low !== expected.low || result.firstPeriod.high !== expected.high) {
        mismatches.push({ slug: solution.slug, actual: result.firstPeriod, expected });
      }
    }
    expect(mismatches).toEqual([]);
  });

  it("порог услуги совпадает с её единицей расчёта", () => {
    const mismatches: { slug: string; actual: unknown; expected: unknown }[] = [];
    for (const service of getServices()) {
      const spec = service.calculator;
      const price = service.price;
      if (!spec || !price) continue;
      const result = estimate(
        spec,
        initialState(spec),
        () => undefined,
        () => undefined,
      );
      let actual: { low: number; high: number } | undefined;
      if (price.unit === "month") {
        actual = result.runPerPeriod;
      } else if (price.unit === "language") {
        actual = result.unitCost;
      } else {
        const setup = spec.terms.find((term) => term.kind === "setup");
        actual =
          setup?.kind === "setup" && typeof setup.amount === "number"
            ? { low: setup.amount, high: setup.amount }
            : undefined;
      }
      const expected = { low: price.amount, high: price.amount };
      if (!actual || actual.low !== expected.low || actual.high !== expected.high) {
        mismatches.push({ slug: service.slug, actual, expected });
      }
    }
    expect(mismatches).toEqual([]);
  });
});
