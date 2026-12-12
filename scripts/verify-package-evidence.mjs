import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { createEvidence } from "#dist/domain/evidence.js";
import {
  createEvidenceBundle,
  serializeEvidenceBundle,
} from "#dist/domain/evidenceBundle.js";
import { unknownTarget } from "#dist/domain/targetIdentity.js";

const ANDROID_ONLY = process.env.REA_ANDROID_ONLY === "1";

/**
 * Round-trip Evidence bundles; full builds also exercise reference import.
 * @param {{
 *   readonly commands: {
 *     run(
 *       command: string,
 *       arguments_: readonly string[],
 *       environment?: NodeJS.ProcessEnv,
 *     ): Promise<string>;
 *     runWithStatus(
 *       command: string,
 *       arguments_: readonly string[],
 *       environment?: NodeJS.ProcessEnv,
 *     ): Promise<{ readonly stdout: string; readonly status: number }>;
 *   };
 *   readonly cli: string;
 *   readonly evidenceRoot: string;
 *   readonly referenceRoot: string;
 *   readonly environment: NodeJS.ProcessEnv;
 * }} options
 */
export async function verifyPackageEvidence({
  commands,
  cli,
  evidenceRoot,
  referenceRoot,
  environment,
}) {
  if (!ANDROID_ONLY) {
    const referenceExecution = await commands.runWithStatus(
      cli,
      ["import-reference-source", referenceRoot, "--json"],
      environment,
    );
    const referenceImport = JSON.parse(referenceExecution.stdout);
    if (process.platform === "win32") {
      if (
        referenceExecution.status !== 1 ||
        referenceImport.code !== "capability_unavailable" ||
        referenceImport.category !== "unsupported_provider"
      )
        throw new Error("packaged reference import did not fail closed");
    } else if (
      referenceExecution.status !== 0 ||
      referenceImport.authority !== "historical-reference" ||
      referenceImport.root_alias !== "$REFERENCE_ROOT" ||
      referenceImport.relationships?.[0]?.resolution !== "internal" ||
      JSON.stringify(referenceImport).includes("PACKAGE_SECRET_SENTINEL")
    )
      throw new Error("packaged historical reference import CLI failed");
  }
  const sourceBundle = createEvidenceBundle([
    createEvidence(
      unknownTarget("not-observed"),
      { id: "package", name: "Package verifier", version: "1" },
      { operation: "health", parameters: {}, result: true },
    ),
  ]);
  const sourceBundlePath = join(evidenceRoot, "source.json");
  const canonicalBundlePath = join(evidenceRoot, "canonical.json");
  await writeFile(sourceBundlePath, serializeEvidenceBundle(sourceBundle));
  const importedBundle = JSON.parse(
    await commands.run(
      cli,
      ["evidence-import", sourceBundlePath, "--json"],
      environment,
    ),
  );
  const exportedBundle = JSON.parse(
    await commands.run(
      cli,
      ["evidence-export", sourceBundlePath, canonicalBundlePath, "--json"],
      environment,
    ),
  );
  const comparedBundle = JSON.parse(
    await commands.run(
      cli,
      ["compare", sourceBundlePath, canonicalBundlePath, "--json"],
      environment,
    ),
  );
  if (
    importedBundle.imported !== 1 ||
    importedBundle.total !== 1 ||
    exportedBundle.records !== 1 ||
    (await readFile(canonicalBundlePath, "utf8")) !==
      serializeEvidenceBundle(sourceBundle) ||
    comparedBundle.status !== "unchanged" ||
    comparedBundle.summary?.records_unchanged !== 1
  )
    throw new Error(
      "packaged CLI evidence bundle comparison round trip failed",
    );
}
