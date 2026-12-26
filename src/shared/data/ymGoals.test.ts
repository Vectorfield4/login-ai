import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { YM_GOAL_DEFINITIONS, YM_GOAL_TARGETS, YM_GOALS } from "./ymGoals";

describe("цели Яндекс Метрики", () => {
  it("назначает отдельный идентификатор каждому событию", () => {
    const goals = Object.values(YM_GOALS);

    expect(new Set(goals).size).toBe(goals.length);
  });

  it("выводит активацию терминала как отдельную цель с точным совпадением", () => {
    const id = "trading_terminal_activated";
    expect(YM_GOALS.tradingTerminal).toBe(id);
    expect(YM_GOAL_TARGETS[YM_GOALS.tradingTerminal]).toBe(id);
    const plan = JSON.parse(
      execFileSync(process.execPath, ["scripts/metrika-goals.mjs"], { encoding: "utf8" }),
    );
    expect(plan.mode).toBe("dry-run");
    expect(plan.goals).toHaveLength(YM_GOAL_DEFINITIONS.length);
    expect(plan.goals).toContainEqual({
      name: id,
      target: id,
      type: "action",
      conditions: [{ type: "exact", url: id }],
    });
  });

  it("документирует каждую цель для настройки счётчика", () => {
    const documentation = readFileSync("docs/frontend/analytics.md", "utf8");

    for (const goal of Object.values(YM_GOALS)) {
      expect(documentation).toContain(`\`${goal}\``);
    }
  });
});
