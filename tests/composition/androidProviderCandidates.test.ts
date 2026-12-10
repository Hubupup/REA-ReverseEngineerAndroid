import { expect, it } from "vitest";

import {
  createBinarySession,
  createNativeDispatchBinarySession,
} from "../../src/composition/binary.js";
import { parseConfig } from "../../src/config/parseConfig.js";
import { silentLogger } from "../../src/logger.js";

/**
 * The Android-only fork publishes Ghidra and IDA as its native engines. A
 * later upstream sync must not widen the deep-provider candidates back to
 * Hopper or Kuna: `REA_ANALYSIS_PROVIDER` would then select an engine this
 * fork does not support, and the product catalog would advertise it.
 */
const ANDROID_DEEP_PROVIDER_IDS = ["ghidra", "ida"];

const candidateIds = async (
  session: ReturnType<typeof createBinarySession>,
): Promise<readonly string[]> => {
  const status = await session.status();
  const candidates = (
    status as unknown as {
      readonly analysis_provider_candidates: readonly {
        readonly provider: { readonly id: string };
      }[];
    }
  ).analysis_provider_candidates;
  return candidates.map(({ provider }) => provider.id).sort();
};

it("composes only the Ghidra and IDA deep-provider candidates", async () => {
  const configured = parseConfig({ REA_ANALYSIS_PROVIDER: "auto" });
  if (!configured.ok) throw configured.error;
  const session = createBinarySession(
    configured.value,
    silentLogger,
    process.env,
  );
  try {
    expect(await candidateIds(session)).toEqual(ANDROID_DEEP_PROVIDER_IDS);
  } finally {
    await session.close();
  }
});

it("keeps the dispatch-metadata session on the same Android candidates", async () => {
  const configured = parseConfig({ REA_ANALYSIS_PROVIDER: "auto" });
  if (!configured.ok) throw configured.error;
  const session = createNativeDispatchBinarySession(
    configured.value,
    silentLogger,
    process.env,
  );
  try {
    expect(await candidateIds(session)).toEqual(ANDROID_DEEP_PROVIDER_IDS);
  } finally {
    await session.close();
  }
});

it("serves only the allowlisted artifact operations", async () => {
  const configured = parseConfig({ REA_ANALYSIS_PROVIDER: "auto" });
  if (!configured.ok) throw configured.error;
  const session = createBinarySession(
    configured.value,
    silentLogger,
    process.env,
  );
  try {
    const status = await session.status();
    const capabilities = (
      status as unknown as {
        readonly capabilities: readonly {
          readonly provider: { readonly id: string };
          readonly groups: readonly {
            readonly operations: readonly string[];
          }[];
        }[];
      }
    ).capabilities;
    const artifactProvider = capabilities.find(
      ({ provider }) => provider.id === "rea-artifact-graph",
    );
    expect(
      artifactProvider?.groups.flatMap(({ operations }) => operations).sort(),
    ).toEqual(["extract_artifact", "inspect_artifact"]);
  } finally {
    await session.close();
  }
});
