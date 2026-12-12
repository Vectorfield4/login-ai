import { createHash, randomUUID } from "node:crypto";
import { lstat, mkdir, mkdtemp, readFile, rename, rm, unlink, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const markerRelativePath = "content/feeds/ai-finance-import.json";
const journalName = "ai-finance-import.journal.json";
const maxCompressedBytes = 32 * 1024 * 1024;
const maxTarBytes = 80 * 1024 * 1024;
const maxFileBytes = 24 * 1024 * 1024;
const maxEntryCount = 256;
const utf8 = new TextDecoder("utf-8", { fatal: true });

export async function importArchiveBytes(archiveBytes, repositoryRoot = root) {
  if (
    !Buffer.isBuffer(archiveBytes) ||
    archiveBytes.length === 0 ||
    archiveBytes.length > maxCompressedBytes
  ) {
    throw new Error("archive size is outside the configured limit");
  }
  const projectRoot = resolve(repositoryRoot);
  await recoverInterruptedImport(projectRoot);
  const archiveFiles = unpackPortableArchive(archiveBytes);
  const { manifest, manifestBytes, importFiles } = validateArchiveFiles(archiveFiles);
  const markerPath = join(projectRoot, ...markerRelativePath.split("/"));
  await assertRootAndParents(projectRoot, markerRelativePath, false);
  const previous = await readOwnershipMarker(markerPath);
  const previousFiles = new Map(previous?.files.map((item) => [item.path, item.sha256]) ?? []);
  const previousMarkerDigest = previous
    ? hash(await readRegularFile(projectRoot, markerRelativePath))
    : null;

  await assertRootAndParents(projectRoot, markerRelativePath, true);
  const incomingDigests = new Map([...importFiles].map(([path, bytes]) => [path, hash(bytes)]));
  for (const [path, nextDigest] of incomingDigests) {
    await assertRootAndParents(projectRoot, path, false);
    const existing = await existingFileDigest(projectRoot, path);
    if (existing === null) continue;
    const ownedDigest = previousFiles.get(path);
    if (!ownedDigest || existing !== ownedDigest) {
      throw new Error(
        "article import would overwrite a file not owned by the previous AI Finance import",
      );
    }
    if (!/^[a-f0-9]{64}$/.test(nextDigest))
      throw new Error("article import contains an invalid digest");
  }
  for (const [path, expectedDigest] of previousFiles) {
    await assertRootAndParents(projectRoot, path, false);
    const existing = await existingFileDigest(projectRoot, path);
    if (existing !== null && existing !== expectedDigest) {
      throw new Error(
        "a previously imported article changed locally; the import was left untouched",
      );
    }
  }

  const marker = {
    version: 1,
    source: "ai-finance",
    importedAt: new Date().toISOString(),
    manifestSha256: hash(manifestBytes),
    files: [...incomingDigests]
      .map(([path, sha256]) => ({ path, sha256 }))
      .sort((left, right) => (left.path < right.path ? -1 : left.path > right.path ? 1 : 0)),
  };
  const markerBytes = Buffer.from(`${JSON.stringify(marker, null, 2)}\n`, "utf8");
  const markerDigest = hash(markerBytes);
  const oldPaths = new Set(previousFiles.keys());
  const backupPaths = [...oldPaths].filter((path) => incomingDigests.has(path));
  const removedPaths = [...oldPaths].filter((path) => !incomingDigests.has(path));
  const backupAll = [...new Set([...backupPaths, ...removedPaths])];

  const feedsDirectory = dirname(markerPath);
  const transactionRoot = await mkdtemp(join(feedsDirectory, ".ai-finance-import-txn-"));
  const transactionName = transactionRoot.slice(feedsDirectory.length + 1);
  const journalPath = join(feedsDirectory, journalName);
  const plan = {
    version: 1,
    transactionName,
    backupPaths: backupAll,
    previousDigests: Object.fromEntries(backupAll.map((path) => [path, previousFiles.get(path)])),
    newDigests: Object.fromEntries(incomingDigests),
    previousMarkerDigest,
    nextMarkerDigest: markerDigest,
  };

  try {
    for (const [path, bytes] of importFiles) {
      const stagedPath = join(transactionRoot, "new", ...path.split("/"));
      await mkdir(dirname(stagedPath), { recursive: true });
      await writeFile(stagedPath, bytes, { flag: "wx" });
    }
    await writeFile(join(transactionRoot, "new-marker.json"), markerBytes, { flag: "wx" });
    await writeFile(join(transactionRoot, "plan.json"), JSON.stringify(plan), { flag: "wx" });
    await writeJsonAtomically(journalPath, plan);

    for (const path of backupAll) {
      const target = resolveInside(projectRoot, path);
      if ((await existingFileDigest(projectRoot, path)) === null) continue;
      const backup = join(transactionRoot, "backup", ...path.split("/"));
      await mkdir(dirname(backup), { recursive: true });
      await rename(target, backup);
    }
    if (previousMarkerDigest !== null) {
      await rename(markerPath, join(transactionRoot, "backup-marker.json"));
    }
    for (const path of importFiles.keys()) {
      const stagedPath = join(transactionRoot, "new", ...path.split("/"));
      const target = resolveInside(projectRoot, path);
      await assertRootAndParents(projectRoot, path, true);
      await rename(stagedPath, target);
    }
    await rename(join(transactionRoot, "new-marker.json"), markerPath);
    await unlink(journalPath);
    await rm(transactionRoot, { recursive: true, force: true }).catch(() => undefined);
  } catch (error) {
    const rolledBack = await rollbackImport(projectRoot, journalPath, transactionRoot);
    if (!rolledBack)
      throw new Error(
        "AI Finance import stopped during a write; the recovery journal was retained",
      );
    throw error instanceof Error ? error : new Error("article import failed and was rolled back");
  }

  return {
    manifestSha256: hash(manifestBytes),
    importedFiles: importFiles.size,
    articleCount: manifest.items.length,
  };
}

export async function importArchiveFromUrl({
  url,
  token,
  repositoryRoot = root,
  fetchImpl = fetch,
}) {
  const archiveUrl = parseArchiveUrl(url);
  const headers = token ? { authorization: `Bearer ${token}` } : {};
  let response;
  try {
    response = await downloadWithSafeRedirects(archiveUrl, headers, fetchImpl);
  } catch {
    throw new Error("cannot download the configured AI Finance archive");
  }
  if (!response.ok)
    throw new Error("configured AI Finance archive returned an unsuccessful response");
  const archiveBytes = await readResponseBounded(response);
  return await importArchiveBytes(archiveBytes, repositoryRoot);
}

export async function recoverInterruptedImport(repositoryRoot = root) {
  const projectRoot = resolve(repositoryRoot);
  const journalPath = join(projectRoot, ...markerRelativePath.split("/"));
  const path = join(dirname(journalPath), journalName);
  let journalBytes;
  try {
    journalBytes = await readRegularFile(
      projectRoot,
      markerRelativePath.replace(/[^/]+$/, journalName),
    );
  } catch (error) {
    if (isMissing(error)) return;
    throw new Error("cannot inspect the previous AI Finance import transaction");
  }
  let plan;
  try {
    plan = JSON.parse(journalBytes.toString("utf8"));
    validateRecoveryPlan(plan);
  } catch {
    throw new Error("previous AI Finance import journal is invalid; files were left untouched");
  }
  const transactionRoot = join(dirname(path), plan.transactionName);
  await rollbackPlan(projectRoot, transactionRoot, path, plan);
  await rm(transactionRoot, { recursive: true, force: true });
  await unlink(path).catch(() => undefined);
}

function unpackPortableArchive(archiveBytes) {
  let tarBytes;
  try {
    tarBytes = gunzipSync(archiveBytes, { maxOutputLength: maxTarBytes });
  } catch {
    throw new Error("article archive is not a valid bounded gzip stream");
  }
  if (tarBytes.length < 1024 || tarBytes.length % 512 !== 0) {
    throw new Error("article archive is not a complete USTAR stream");
  }
  const files = new Map();
  let offset = 0;
  let terminated = false;
  while (offset + 512 <= tarBytes.length) {
    const header = tarBytes.subarray(offset, offset + 512);
    if (header.every((byte) => byte === 0)) {
      const second = tarBytes.subarray(offset + 512, offset + 1024);
      if (
        second.length !== 512 ||
        !second.every((byte) => byte === 0) ||
        !tarBytes.subarray(offset + 1024).every((byte) => byte === 0)
      ) {
        throw new Error("article archive has data after its terminator");
      }
      terminated = true;
      break;
    }
    validateTarHeader(header);
    const path = tarPath(header);
    if (!isAllowedArchivePath(path)) throw new Error("article archive contains a disallowed path");
    if (header[156] !== 0 && header[156] !== 48) {
      throw new Error("article archive contains a link or non-regular filesystem entry");
    }
    const size = parseOctal(header.subarray(124, 136));
    if (size > maxFileBytes || offset + 512 + size > tarBytes.length) {
      throw new Error("article archive entry exceeds its size limit or is truncated");
    }
    if (files.has(path) || files.size >= maxEntryCount) {
      throw new Error("article archive contains duplicate or excessive entries");
    }
    files.set(path, Buffer.from(tarBytes.subarray(offset + 512, offset + 512 + size)));
    offset += 512 + Math.ceil(size / 512) * 512;
  }
  if (!terminated || !files.has("manifest.json")) {
    throw new Error("article archive is missing its manifest or terminator");
  }
  return files;
}

function validateTarHeader(header) {
  if (header.subarray(257, 263).toString("ascii") !== "ustar\0") {
    throw new Error("article archive must use portable USTAR headers");
  }
  const expected = parseOctal(header.subarray(148, 156));
  let actual = 0;
  for (let index = 0; index < header.length; index += 1) {
    actual += index >= 148 && index < 156 ? 32 : header[index];
  }
  if (expected !== actual)
    throw new Error("article archive contains an invalid tar header checksum");
}

function tarPath(header) {
  let name;
  let prefix;
  try {
    name = utf8.decode(trimTarField(header.subarray(0, 100)));
    prefix = utf8.decode(trimTarField(header.subarray(345, 500)));
  } catch {
    throw new Error("article archive contains an invalid UTF-8 path");
  }
  return prefix ? `${prefix}/${name}` : name;
}

function trimTarField(value) {
  const end = value.indexOf(0);
  const result = end === -1 ? value : value.subarray(0, end);
  if (end !== -1 && value.subarray(end).some((byte) => byte !== 0)) {
    throw new Error("article archive path has invalid padding");
  }
  return result;
}

function parseOctal(bytes) {
  if (bytes[0] & 0x80) throw new Error("base-256 tar numbers are not supported");
  const text = bytes.toString("ascii").replace(/\0.*$/s, "").trim();
  if (!text) return 0;
  if (!/^[0-7]+$/.test(text)) throw new Error("article archive contains an invalid tar number");
  const value = Number.parseInt(text, 8);
  if (!Number.isSafeInteger(value) || value < 0)
    throw new Error("article archive tar number is too large");
  return value;
}

function validateArchiveFiles(files) {
  const manifestBytes = files.get("manifest.json");
  if (!manifestBytes || manifestBytes.length > 1024 * 1024)
    throw new Error("article archive manifest is missing or oversized");
  let manifest;
  try {
    manifest = JSON.parse(utf8.decode(manifestBytes));
  } catch {
    throw new Error("article archive manifest is invalid JSON");
  }
  if (
    !isObject(manifest) ||
    manifest.version !== 1 ||
    manifest.source !== "ai-finance" ||
    !isIsoTimestamp(manifest.generatedAt) ||
    !Array.isArray(manifest.items) ||
    manifest.items.length > 200
  ) {
    throw new Error("article archive manifest does not match v1");
  }

  const expected = new Map([["manifest.json", hash(manifestBytes)]]);
  const importFiles = new Map();
  const seen = new Set();
  const slugById = new Map();
  for (const item of manifest.items) {
    if (
      !isObject(item) ||
      item.source !== "ai-finance" ||
      typeof item.id !== "string" ||
      item.id.length < 1 ||
      item.id.length > 200 ||
      typeof item.slug !== "string" ||
      !/^af-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug) ||
      (item.lang !== "ru" && item.lang !== "en") ||
      typeof item.title !== "string" ||
      item.title.trim().length < 10 ||
      item.title.length > 120 ||
      typeof item.excerpt !== "string" ||
      item.excerpt.trim().length < 20 ||
      item.excerpt.length > 300 ||
      !isIsoTimestamp(item.publishedAt) ||
      Date.parse(item.publishedAt) > Date.now() ||
      typeof item.canonicalUrl !== "string" ||
      !/^[a-f0-9]{64}$/.test(item.articleSha256) ||
      !Array.isArray(item.assets) ||
      item.assets.length < 1 ||
      !isObject(item.provenance) ||
      !Array.isArray(item.provenance.eventSources) ||
      item.provenance.eventSources.length === 0
    ) {
      throw new Error("article archive contains invalid publication metadata");
    }
    const pair = `${item.id}\0${item.lang}`;
    if (seen.has(pair)) throw new Error("article archive contains duplicate locale entries");
    seen.add(pair);
    const knownSlug = slugById.get(item.id);
    if (knownSlug && knownSlug !== item.slug)
      throw new Error("article locales use different slugs");
    slugById.set(item.id, item.slug);

    const expectedArticlePath = `articles/${item.slug}.${item.lang}.md`;
    const expectedCanonical = `/${item.lang}/news/${item.slug}/`;
    if (item.articlePath !== expectedArticlePath || item.canonicalUrl !== expectedCanonical) {
      throw new Error("article archive route does not match its locale and slug");
    }
    const article = files.get(item.articlePath);
    if (!article || hash(article) !== item.articleSha256)
      throw new Error("article digest does not match the manifest");
    validateArticle(article, item);
    importFiles.set(item.articlePath, article);
    expected.set(item.articlePath, item.articleSha256);

    if (
      typeof item.image !== "string" ||
      !item.assets.some((asset) => asset?.path === item.image)
    ) {
      throw new Error("article image is not listed as a local asset");
    }
    for (const asset of item.assets) {
      if (
        !isObject(asset) ||
        typeof asset.path !== "string" ||
        !/^assets\/images\/articles\/af-[a-z0-9]+(?:-[a-z0-9]+)*\.(?:png|jpg|jpeg|webp)$/.test(
          asset.path,
        ) ||
        !/^[a-f0-9]{64}$/.test(asset.sha256)
      ) {
        throw new Error("article archive contains an invalid asset reference");
      }
      const priorDigest = expected.get(asset.path);
      if (priorDigest && priorDigest !== asset.sha256)
        throw new Error("shared asset digests do not match");
      const bytes = files.get(asset.path);
      if (!bytes || hash(bytes) !== asset.sha256)
        throw new Error("asset digest does not match the manifest");
      expected.set(asset.path, asset.sha256);
      importFiles.set(asset.path, bytes);
    }
  }
  if (files.size !== expected.size || [...files.keys()].some((path) => !expected.has(path))) {
    throw new Error("article archive contains files not approved by its manifest");
  }
  return { manifest, manifestBytes, importFiles };
}

function validateArticle(bytes, item) {
  let markdown;
  try {
    markdown = utf8.decode(bytes);
  } catch {
    throw new Error("article Markdown is not valid UTF-8");
  }
  const end = markdown.indexOf("\n---\n", 4);
  if (!markdown.startsWith("---\n") || end < 0 || !markdown.slice(end + 5).trim()) {
    throw new Error("article Markdown is missing its frontmatter or body");
  }
  const lines = new Set(markdown.slice(4, end).split("\n"));
  for (const line of [
    `title: ${JSON.stringify(item.title)}`,
    "draft: false",
    `publishedAt: ${JSON.stringify(item.publishedAt)}`,
    `canonicalUrl: ${JSON.stringify(item.canonicalUrl)}`,
    "source: ai-finance",
  ]) {
    if (!lines.has(line)) throw new Error("article frontmatter does not match the manifest");
  }
}

async function downloadWithSafeRedirects(initialUrl, headers, fetchImpl) {
  let url = initialUrl;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const response = await fetchImpl(url, {
      headers,
      redirect: "manual",
      signal: AbortSignal.timeout(30_000),
    });
    if (response.status < 300 || response.status >= 400) return response;
    const location = response.headers.get("location");
    if (!location || attempt === 3) throw new Error("archive redirect limit exceeded");
    const next = new URL(location, url);
    if (next.origin !== initialUrl.origin || next.protocol !== "https:") {
      throw new Error("archive redirect changed origin");
    }
    url = next;
  }
  throw new Error("archive redirect limit exceeded");
}

function parseArchiveUrl(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error("configured AI Finance archive URL is invalid");
  }
  if (url.protocol !== "https:" || url.username || url.password || url.hash) {
    throw new Error(
      "configured AI Finance archive URL must be an HTTPS URL without user info or fragments",
    );
  }
  return url;
}

async function readResponseBounded(response) {
  const declared = Number(response.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > maxCompressedBytes) {
    throw new Error("configured AI Finance archive exceeds its download limit");
  }
  if (!response.body) throw new Error("configured AI Finance archive response is empty");
  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxCompressedBytes) {
        await reader.cancel();
        throw new Error("configured AI Finance archive exceeds its download limit");
      }
      chunks.push(Buffer.from(value));
    }
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(chunks, total);
}

async function readOwnershipMarker(path) {
  let bytes;
  try {
    bytes = await readFile(path);
  } catch (error) {
    if (isMissing(error)) return null;
    throw new Error("cannot read AI Finance import ownership marker");
  }
  let marker;
  try {
    marker = JSON.parse(bytes.toString("utf8"));
  } catch {
    throw new Error("AI Finance import ownership marker is malformed");
  }
  if (
    !isObject(marker) ||
    marker.version !== 1 ||
    marker.source !== "ai-finance" ||
    !isIsoTimestamp(marker.importedAt) ||
    !/^[a-f0-9]{64}$/.test(marker.manifestSha256) ||
    !Array.isArray(marker.files) ||
    marker.files.length > maxEntryCount
  ) {
    throw new Error("AI Finance import ownership marker is invalid");
  }
  const seen = new Set();
  for (const file of marker.files) {
    if (
      !isObject(file) ||
      !isImportPath(file.path) ||
      !/^[a-f0-9]{64}$/.test(file.sha256) ||
      seen.has(file.path)
    ) {
      throw new Error("AI Finance import ownership marker contains an invalid file");
    }
    seen.add(file.path);
  }
  return marker;
}

async function existingFileDigest(projectRoot, path) {
  const target =
    path === markerRelativePath
      ? resolve(projectRoot, ...markerRelativePath.split("/"))
      : resolveInside(projectRoot, path);
  try {
    const stats = await lstat(target);
    if (stats.isSymbolicLink() || !stats.isFile()) {
      throw new Error("article import target is not a regular file");
    }
    return hash(await readFile(target));
  } catch (error) {
    if (isMissing(error)) return null;
    throw error;
  }
}

async function assertRootAndParents(projectRoot, path, create) {
  if (!isImportPath(path) && path !== markerRelativePath)
    throw new Error("article import target path is invalid");
  const rootStats = await lstat(projectRoot);
  if (rootStats.isSymbolicLink() || !rootStats.isDirectory())
    throw new Error("repository root must be a regular directory");
  const parts = path.split("/").slice(0, -1);
  let current = projectRoot;
  for (const part of parts) {
    current = join(current, part);
    try {
      const stats = await lstat(current);
      if (stats.isSymbolicLink() || !stats.isDirectory())
        throw new Error("article import parent is not a regular directory");
    } catch (error) {
      if (!isMissing(error)) throw error;
      if (create) await mkdir(current);
      else return;
    }
  }
  const target =
    path === markerRelativePath
      ? resolve(projectRoot, ...markerRelativePath.split("/"))
      : resolveInside(projectRoot, path);
  try {
    const stats = await lstat(target);
    if (stats.isSymbolicLink() || !stats.isFile())
      throw new Error("article import target is not a regular file");
  } catch (error) {
    if (!isMissing(error)) throw error;
  }
}

function resolveInside(projectRoot, path) {
  if (!isImportPath(path)) throw new Error("article import path is invalid");
  const target = resolve(projectRoot, ...path.split("/"));
  const rel = relative(projectRoot, target);
  if (rel === ".." || rel.startsWith(`..${sep}`))
    throw new Error("article import path escapes the repository");
  return target;
}

function isAllowedArchivePath(path) {
  return path === "manifest.json" || isArticlePath(path) || isAssetPath(path);
}

function isImportPath(path) {
  return isArticlePath(path) || isAssetPath(path);
}

function isArticlePath(path) {
  return (
    typeof path === "string" && /^articles\/af-[a-z0-9]+(?:-[a-z0-9]+)*\.(?:ru|en)\.md$/.test(path)
  );
}

function isAssetPath(path) {
  return (
    typeof path === "string" &&
    /^assets\/images\/articles\/af-[a-z0-9]+(?:-[a-z0-9]+)*\.(?:png|jpg|jpeg|webp)$/.test(path)
  );
}

async function rollbackImport(projectRoot, journalPath, stagedTransactionRoot) {
  try {
    const plan = JSON.parse(await readFile(journalPath, "utf8"));
    validateRecoveryPlan(plan);
    const transactionRoot = join(dirname(journalPath), plan.transactionName);
    await rollbackPlan(projectRoot, transactionRoot, journalPath, plan);
    await rm(transactionRoot, { recursive: true, force: true });
    await unlink(journalPath).catch(() => undefined);
    return true;
  } catch {
    const journalExists = await pathExists(journalPath);
    if (journalExists) return false;
    await rm(stagedTransactionRoot, { recursive: true, force: true }).catch(() => undefined);
    return true;
  }
}

async function rollbackPlan(projectRoot, transactionRoot, journalPath, plan) {
  const markerPath = join(projectRoot, ...markerRelativePath.split("/"));
  for (const [path, nextDigest] of Object.entries(plan.newDigests)) {
    const target = resolveInside(projectRoot, path);
    const currentDigest = await pathDigest(target);
    if (currentDigest === null) continue;
    const oldDigest = plan.previousDigests[path];
    if (currentDigest !== nextDigest && currentDigest !== oldDigest) {
      throw new Error("article file changed during interrupted import");
    }
    const backup = join(transactionRoot, "backup", ...path.split("/"));
    const backupExists = await pathExists(backup);
    if (backupExists && currentDigest === nextDigest) await unlink(target);
    else if (!backupExists && !plan.previousDigests[path] && currentDigest === nextDigest)
      await unlink(target);
  }
  for (const path of plan.backupPaths) {
    const backup = join(transactionRoot, "backup", ...path.split("/"));
    if (!(await pathExists(backup))) continue;
    const target = resolveInside(projectRoot, path);
    const currentDigest = await pathDigest(target);
    const previousDigest = plan.previousDigests[path];
    if (currentDigest !== null && currentDigest !== previousDigest) {
      throw new Error("article import target changed before transaction recovery");
    }
    if (currentDigest === null) {
      await assertRootAndParents(projectRoot, path, true);
      await rename(backup, target);
    }
  }
  const markerBackup = join(transactionRoot, "backup-marker.json");
  if (await pathExists(markerBackup)) {
    const currentMarker = await pathDigest(markerPath);
    if (currentMarker !== null) {
      if (currentMarker !== plan.nextMarkerDigest)
        throw new Error("ownership marker changed during interrupted import");
      await unlink(markerPath);
    }
    await mkdir(dirname(markerPath), { recursive: true });
    await rename(markerBackup, markerPath);
  } else if (
    plan.previousMarkerDigest === null &&
    (await pathDigest(markerPath)) === plan.nextMarkerDigest
  ) {
    await unlink(markerPath);
  }
  void journalPath;
}

function validateRecoveryPlan(plan) {
  if (
    !isObject(plan) ||
    plan.version !== 1 ||
    typeof plan.transactionName !== "string" ||
    !/^\.ai-finance-import-txn-[a-zA-Z0-9-]+$/.test(plan.transactionName) ||
    !Array.isArray(plan.backupPaths) ||
    !isObject(plan.previousDigests) ||
    !isObject(plan.newDigests) ||
    (plan.previousMarkerDigest !== null && !/^[a-f0-9]{64}$/.test(plan.previousMarkerDigest)) ||
    !/^[a-f0-9]{64}$/.test(plan.nextMarkerDigest)
  ) {
    throw new Error("invalid AI Finance import recovery plan");
  }
  for (const path of [...plan.backupPaths, ...Object.keys(plan.newDigests)]) {
    if (!isImportPath(path)) throw new Error("invalid AI Finance import path in recovery plan");
  }
  for (const path of plan.backupPaths) {
    if (!/^[a-f0-9]{64}$/.test(plan.previousDigests[path] ?? "")) {
      throw new Error("invalid previous digest in AI Finance import plan");
    }
  }
  for (const digest of Object.values(plan.newDigests)) {
    if (typeof digest !== "string" || !/^[a-f0-9]{64}$/.test(digest)) {
      throw new Error("invalid next digest in AI Finance import plan");
    }
  }
}

async function pathExists(path) {
  try {
    await lstat(path);
    return true;
  } catch (error) {
    return !isMissing(error);
  }
}

async function pathDigest(path) {
  try {
    const stats = await lstat(path);
    if (stats.isSymbolicLink() || !stats.isFile())
      throw new Error("import recovery path is not a regular file");
    return hash(await readFile(path));
  } catch (error) {
    if (isMissing(error)) return null;
    throw error;
  }
}

async function writeJsonAtomically(path, value) {
  const temporary = `${path}.tmp-${randomUUID()}`;
  try {
    await writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`, { flag: "wx" });
    await rename(temporary, path);
  } catch (error) {
    await unlink(temporary).catch(() => undefined);
    throw error;
  }
}

async function readRegularFile(projectRoot, relativePath) {
  if (!relativePath || relativePath.includes("\\") || relativePath.startsWith("/")) {
    throw new Error("unsafe repository-relative path");
  }
  let current = projectRoot;
  for (const [index, part] of relativePath.split("/").entries()) {
    if (!part || part === "." || part === "..") throw new Error("unsafe repository-relative path");
    current = join(current, part);
    const stats = await lstat(current);
    if (
      stats.isSymbolicLink() ||
      (index < relativePath.split("/").length - 1 && !stats.isDirectory()) ||
      (index === relativePath.split("/").length - 1 && !stats.isFile())
    ) {
      throw new Error("repository feed path is not a regular file");
    }
  }
  return await readFile(current);
}

function isIsoTimestamp(value) {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value) &&
    Number.isFinite(Date.parse(value))
  );
}

function isObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hash(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

function isMissing(error) {
  return typeof error === "object" && error !== null && error.code === "ENOENT";
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))) {
  const archiveUrl = process.env.AF_ARTICLE_ARCHIVE_URL?.trim();
  if (!archiveUrl) {
    process.stderr.write("AI Finance archive URL is unset; keeping the last imported articles.\n");
  } else {
    importArchiveFromUrl({
      url: archiveUrl,
      token: process.env.AF_ARTICLE_ARCHIVE_TOKEN,
    })
      .then((result) => {
        process.stdout.write(
          `Imported ${result.importedFiles} AI Finance article and asset files.\n`,
        );
      })
      .catch((error) => {
        const message = error instanceof Error ? error.message : "archive import failed";
        process.stderr.write(`AI Finance article import failed: ${message}\n`);
        process.exitCode = 1;
      });
  }
}
