import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const registryPath = resolve(scriptDir, "../src/shared/data/ymGoals.ts");
const counterId = process.env.YANDEX_METRIKA_COUNTER_ID ?? "109615934";
const apply = process.argv.includes("--apply");

/** Read the canonical string values without duplicating the goal registry. */
async function readGoalIds() {
  const source = await readFile(registryPath, "utf8");
  const ids = [...source.matchAll(/^\s+[A-Za-z][A-Za-z0-9]*:\s+"([a-z][a-z0-9_]+)",?$/gm)].map(
    (match) => match[1],
  );

  if (ids.length === 0 || new Set(ids).size !== ids.length) {
    throw new Error("The Yandex Metrika goal registry is empty or contains duplicate IDs.");
  }

  return ids;
}

function isMatchingActionGoal(goal, id) {
  return (
    goal.type === "action" &&
    goal.conditions?.some((condition) => condition.type === "exact" && condition.url === id)
  );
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

  const ids = await readGoalIds();
  const definitions = ids.map((id) => ({
    name: id,
    type: "action",
    conditions: [{ type: "exact", url: id }],
  }));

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
    const matchingGoals = existingGoals.filter((goal) =>
      isMatchingActionGoal(goal, definition.name),
    );
    if (matchingGoals.length > 1) {
      throw new Error(`More than one action goal already matches ${definition.name}.`);
    }
    if (matchingGoals.length === 1) {
      skipped.push(definition.name);
      continue;
    }

    const nameCollision = existingGoals.find((goal) => goal.name === definition.name);
    if (nameCollision) {
      throw new Error(`Goal name ${definition.name} already exists with a different condition.`);
    }

    const result = await requestMetrika("/goals", {
      method: "POST",
      body: JSON.stringify({ goal: definition }),
    });
    created.push({ name: definition.name, id: result.goal?.id });
  }

  console.log(JSON.stringify({ mode: "apply", counterId, created, skipped }, null, 2));
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
