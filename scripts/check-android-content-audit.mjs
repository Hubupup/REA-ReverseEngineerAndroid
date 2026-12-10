import { readdir, readFile, stat } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = join(
  root,
  "docs",
  "maintenance",
  "android-content-audit.json",
);
const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
const allowedClassifications = new Set(manifest.classifications);
const seen = new Set();
const issues = [];

const exists = async (path) => {
  try {
    return (await stat(join(root, path))).isFile();
  } catch (cause) {
    if (cause?.code === "ENOENT") return false;
    throw cause;
  }
};

for (const [index, entry] of (manifest.entries ?? []).entries()) {
  const where = `entries[${String(index)}]`;
  if (typeof entry.path !== "string" || entry.path.length === 0)
    issues.push(`${where}: path must be a nonempty string`);
  if (seen.has(entry.path)) issues.push(`${entry.path}: duplicate audit entry`);
  seen.add(entry.path);
  if (!allowedClassifications.has(entry.classification))
    issues.push(
      `${entry.path}: unknown classification ${entry.classification}`,
    );
  if (typeof entry.action !== "string" || entry.action.length === 0)
    issues.push(`${entry.path}: action must be a nonempty string`);
  if (typeof entry.rationale !== "string" || entry.rationale.length === 0)
    issues.push(`${entry.path}: rationale must be a nonempty string`);

  // A path the audit records as removed must not come back. A later upstream
  // sync that reintroduces it silently restores a non-Android claim.
  if (entry.action === "removed" && (await exists(entry.path)))
    issues.push(
      `${entry.path}: removed path is present; delete it or reclassify it`,
    );

  // A restored or added path must exist, or the decision is stale.
  if (
    (entry.action === "restored" || entry.action === "added") &&
    !(await exists(entry.path))
  )
    issues.push(`${entry.path}: ${entry.action} path is missing`);

  // A merged path names where its Android-relevant content went.
  if (entry.action === "merged") {
    const target = entry.merged_into;
    if (typeof target !== "string" || target.length === 0)
      issues.push(`${entry.path}: merged entry needs a merged_into target`);
    else if (!(await exists(target)))
      issues.push(`${entry.path}: merged target ${target} is missing`);
  }
}

if ((manifest.entries ?? []).length === 0)
  issues.push("android content audit has no entries");

// Every documentation and website path must carry a recorded decision, so a
// new page cannot enter the tree without an Android relevance statement.
const auditedRoots = ["docs", "website"];
const skippedSegments = new Set([
  ".vitepress",
  "_site",
  ".i18n-tmp",
  ".venv",
  ".wrangler",
  "node_modules",
]);
const trackedExtensions = new Set([".md", ".html"]);
const unaudited = [];
for (const auditedRoot of auditedRoots) {
  const directories = [join(root, auditedRoot)];
  while (directories.length > 0) {
    const directory = directories.pop();
    for (const item of await readdir(directory, { withFileTypes: true })) {
      if (skippedSegments.has(item.name)) continue;
      const path = join(directory, item.name);
      if (item.isDirectory()) {
        directories.push(path);
        continue;
      }
      if (!trackedExtensions.has(item.name.slice(item.name.lastIndexOf("."))))
        continue;
      const relative = path
        .slice(root.length + 1)
        .split("\\")
        .join("/");
      if (!seen.has(relative)) unaudited.push(relative);
    }
  }
}
for (const path of unaudited.sort())
  issues.push(`${path}: documentation path has no audit entry`);

if (issues.length > 0)
  throw new Error(`Android content audit failed:\n- ${issues.join("\n- ")}`);

console.log(
  JSON.stringify({
    audit_entries: manifest.entries.length,
    audited_documentation_paths: seen.size,
    classifications: Object.fromEntries(
      [...allowedClassifications].map((classification) => [
        classification,
        manifest.entries.filter(
          (entry) => entry.classification === classification,
        ).length,
      ]),
    ),
  }),
);
