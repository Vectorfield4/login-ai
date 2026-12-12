import { lstat, realpath, symlink } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const bundleRoot = resolve(
  process.env.AF_ARTICLE_BUNDLE_DIR?.trim() ||
    join(root, "..", "ai-finance-data", "generated", "articles"),
);

try {
  await Promise.all([
    ensureLink(join(bundleRoot, "articles"), join(root, "articles", "ai-finance")),
    ensureLink(
      join(bundleRoot, "assets", "images", "articles"),
      join(root, "assets", "images", "articles", "ai-finance"),
    ),
  ]);
  process.stdout.write("AI Finance article and image links are ready.\n");
} catch (error) {
  const message =
    error instanceof Error ? error.message : "local article links could not be created";
  process.stderr.write(`AI Finance local link setup stopped: ${message}\n`);
  process.exitCode = 1;
}

async function ensureLink(targetPath, linkPath) {
  const targetStats = await lstat(targetPath).catch(() => null);
  if (!targetStats || targetStats.isSymbolicLink() || !targetStats.isDirectory()) {
    throw new Error("the configured bundle directory is missing or is not a regular directory");
  }
  const resolvedTarget = await realpath(targetPath);
  const linkStats = await lstat(linkPath).catch(() => null);
  if (linkStats) {
    if (!linkStats.isSymbolicLink()) {
      throw new Error(
        "an existing destination is not a symlink or junction; it was left unchanged",
      );
    }
    const resolvedLink = await realpath(linkPath);
    if (normalizePath(resolvedLink) !== normalizePath(resolvedTarget)) {
      throw new Error("an existing link points elsewhere; it was left unchanged");
    }
    return;
  }
  await symlink(resolvedTarget, linkPath, process.platform === "win32" ? "junction" : "dir");
}

function normalizePath(path) {
  const normalized = resolve(path).replaceAll("\\", "/");
  return process.platform === "win32" ? normalized.toLowerCase() : normalized;
}
