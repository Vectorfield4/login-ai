import { describe, expect, it } from "vitest";
import { getServiceBySlug } from "@/entities/service";
import { formatDocTitle, resolvePageMeta } from "@/shared/data/seo";
import { astroDicts } from "@/shared/i18n/dict";
import { createT } from "@/shared/i18n/t";

describe("Разработка ПО для биржевой торговли", () => {
  it.each(["ru", "en"] as const)(
    "%s — страница доступна из каталога и имеет собственные метаданные",
    (lang) => {
      const service = getServiceBySlug("trading-software");
      expect(service?.group).toBe("engineering");
      if (!service) return;
      const t = createT(lang, astroDicts);
      const meta = resolvePageMeta(lang, "/services/trading-software/");
      expect(meta.title).toBe(formatDocTitle(t(service.title)));
      expect(meta.description).toBe(t(service.description));
      expect(meta.description.length).toBeLessThanOrEqual(125);
      expect(service.calculator?.terms).toContainEqual(
        expect.objectContaining({ kind: "setup", amount: service.price?.amount }),
      );
    },
  );

  it.each(["ru", "en"] as const)("%s — каталог API различает заявки и данные биржи", (lang) => {
    const t = createT(lang, astroDicts);
    const features = getServiceBySlug("trading-software")?.features ?? [];
    const cards = features.map(({ title, text }) => [t(title), t(text)]);
    for (const name of ["Invest API", "ALOR OpenAPI", "QUIK", "MOEX ISS"]) {
      expect(
        cards.some(([title]) => title.includes(name)),
        name,
      ).toBe(true);
    }
    const marketData = cards.find(([title]) => title.includes("MOEX ISS"));
    expect(marketData?.[1]).toMatch(lang === "ru" ? /истори/iu : /histor/i);
    expect(marketData?.[1]).toMatch(lang === "ru" ? /брокер/iu : /broker/i);
  });
});
