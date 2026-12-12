import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { YM_GOALS } from "./ymGoals";

describe("цели Яндекс Метрики", () => {
  it("назначает отдельный идентификатор каждому событию", () => {
    const goals = Object.values(YM_GOALS);

    expect(new Set(goals).size).toBe(goals.length);
  });

  it("документирует каждую цель для настройки счётчика", () => {
    const documentation = readFileSync("docs/frontend/analytics.md", "utf8");

    for (const goal of Object.values(YM_GOALS)) {
      expect(documentation).toContain(`\`${goal}\``);
    }
  });
});
