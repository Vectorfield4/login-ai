import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import stylex from "@stylexjs/unplugin/vite";

const root = fileURLToPath(new URL("../", import.meta.url));
const sourceRoot = path.join(root, "src");
const publicRoot = path.join(root, "public");
const stylesheetPath = path.join(publicRoot, "stylex.css");
const stylexPlugin = stylex({
  useCSSLayers: true,
  aliases: { "@/*": `${sourceRoot}/*` },
});

await stylexPlugin.buildStart.call(stylexPlugin);

async function collectSourceFiles(directory) {
  const files = [];

  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectSourceFiles(entryPath)));
    } else if (/\.[jt]sx?$/.test(entry.name)) {
      files.push(entryPath);
    }
  }

  return files;
}

for (const filePath of await collectSourceFiles(sourceRoot)) {
  const source = await readFile(filePath, "utf8");
  if (!source.includes("@stylexjs/stylex") && !/from\s+["']stylex["']/.test(source)) {
    continue;
  }

  await stylexPlugin.transform.call(stylexPlugin, source, filePath);
}

const css = stylexPlugin.__stylexCollectCss();
if (!css) {
  throw new Error("StyleX did not produce any CSS.");
}

await writeFile(stylesheetPath, css, "utf8");
