import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const registryPath = resolve(scriptDir, "../src/shared/data/ymGoals.ts");
const counterId = process.env.YANDEX_METRIKA_COUNTER_ID ?? "109615934";
const apply = process.argv.includes("--apply");

/** Read the shared grouped goal definitions without duplicating their schema. */
async function readGoalDefinitions() {
  const source = await readFile(registryPath, "utf8");
  const start = source.indexOf("export const YM_GOAL_DEFINITIONS = [");
  const end = source.indexOf("] as const;", start);
  if (start < 0 || end < 0) throw new Error("The grouped Metrica goal definitions are missing.");
  const definitionSource = source.slice(start, end);
  const definitionPattern =
    /\{\s*name:\s*"([a-z][a-z0-9_]+)",\s*target:\s*"([a-z][a-z0-9_]+)",\s*type:\s*"(exact|contain)",\s*url:\s*"([a-z][a-z0-9_]*)",?\s*\}/g;
  const definitions = [...definitionSource.matchAll(definitionPattern)].map(
    ([, name, target, conditionType, url]) => ({
      name,
      target,
      type: "action",
      conditions: [{ type: conditionType, url }],
    }),
  );

  if (
    definitions.length !== 10 ||
    new Set(definitions.map(({ name }) => name)).size !== definitions.length
  ) {
    throw new Error(
      "The grouped Yandex Metrica goal definitions are incomplete or contain duplicate names.",
    );
  }

  return definitions;
}

async function requestMetrika(path, options = {}) {
  const response = await fetch(
    `https://api-metrika.yandex.net/management/v1/counter/${counterId}${path}`,
    {
      ...options,
      headers: {
        Authorization: `OAuth ${process.env.YANDEX_METRIKA_OAUTH_TOKEN}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
    },
  );

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Yandex Metrika API returned ${response.status}: ${body}`);
  }

  return response.json();
}

async function main() {
  if (!/^\d+$/.test(counterId)) {
    throw new Error("YANDEX_METRIKA_COUNTER_ID must contain digits only.");
  }

  const definitions = await readGoalDefinitions();

  if (!apply) {
    console.log(
      JSON.stringify(
        { mode: "dry-run", counterId, goalCount: definitions.length, goals: definitions },
        null,
        2,
      ),
    );
    return;
  }

  if (!process.env.YANDEX_METRIKA_OAUTH_TOKEN) {
    throw new Error("Set YANDEX_METRIKA_OAUTH_TOKEN locally before using --apply.");
  }

  const { goals: existingGoals = [] } = await requestMetrika("/goals");
  const created = [];
  const skipped = [];

  for (const definition of definitions) {
    const condition = definition.conditions[0];
    const matchingGoals = existingGoals.filter(
      (goal) =>
        goal.type === "action" &&
        goal.conditions?.some(
          (existing) => existing.type === condition.type && existing.url === condition.url,
        ),
    );
    if (matchingGoals.length > 1) {
      throw new Error(`More than one action goal already matches ${definition.name}.`);
    }
    if (matchingGoals.length === 1) {
      skipped.push({
        name: definition.name,
        id: matchingGoals[0].id,
        existingName: matchingGoals[0].name,
      });
      continue;
    }

    const nameCollision = existingGoals.find((goal) => goal.name === definition.name);
    if (nameCollision) {
      throw new Error(`Goal name ${definition.name} already exists with a different condition.`);
    }

    const { name, type, conditions } = definition;
    const result = await requestMetrika("/goals", {
      method: "POST",
      body: JSON.stringify({ goal: { name, type, conditions } }),
    });
    created.push({ name, id: result.goal?.id });
  }

  console.log(
    JSON.stringify(
      { mode: "apply", counterId, created, skipped, autoEmailGoal: "retained by Metrica" },
      null,
      2,
    ),
  );
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
