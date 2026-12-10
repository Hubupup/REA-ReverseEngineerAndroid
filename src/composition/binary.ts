import type { SessionLimitationDelivery } from "../application/binary/SessionLimitationContext.js";
import type { AnalysisSettingsReader } from "../domain/analysisSettings.js";
import { runtimeAnalysisConfig } from "../config/runtimeAnalysisSettings.js";
import { snapshotEnvironment } from "../process/snapshotEnvironment.js";
import type { AppConfig } from "../config/types.js";
import type { BinarySession } from "../application/binary/BinarySession.js";
import type { ArtifactPathInspectionDependencies } from "../application/artifacts/ArtifactPathInspection.js";
import { GhidraProvider } from "../ghidra/GhidraProvider.js";
import { createIdaMcpConnection } from "../ida/IdaMcpConnection.js";
import { IdaProvider } from "../ida/IdaProvider.js";
import type { Logger } from "pino";
import { managedStaticProviderDeclaration } from "./auxiliaryAnalysisProviders.js";
import { AnalysisProviderRegistry } from "../application/binary/AnalysisProviderRegistry.js";
import { composeBinarySession } from "../application/binary/BinarySessionComposition.js";
import { LazyAnalysisProvider } from "../application/binary/LazyAnalysisProvider.js";
import { HOST_PLATFORM } from "../platform/HostPlatform.js";
import { artifactCapabilities } from "../artifacts/ArtifactProviderMetadata.js";
import { ARTIFACT_GRAPH_PROVIDER } from "../domain/investigationProviders.js";
import type { AnalysisProvider } from "../ports/AnalysisProvider.js";

/** Artifact operations published by the Android-only MCP surface. */
const ANDROID_ARTIFACT_OPERATIONS: ReadonlySet<string> = new Set([
  "inspect_artifact",
  "extract_artifact",
]);

/**
 * Compose the target-switching runtime shared directly by CLI and MCP adapters.
 * This is the sole production wiring point, so both adapters share identical
 * provider selection, profile, lifecycle, and Evidence semantics. Only the
 * session's lifetime differs: a persistent session states shared provider
 * limitations once and references them (`sessionLimitations: "reference"`),
 * while a one-call session keeps them inline.
 */
export const createBinarySession = (
  config: AppConfig,
  logger: Logger,
  selectedEnvironment: Readonly<NodeJS.ProcessEnv>,
  settings?: AnalysisSettingsReader,
  sessionLimitations?: SessionLimitationDelivery,
): BinarySession =>
  composeDeepBinarySession(
    runtimeAnalysisConfig(config, settings),
    logger,
    selectedEnvironment,
    settings,
    sessionLimitations,
  );

/**
 * Compose the deep session a dispatch-metadata inspection would use. The
 * Android-only surface publishes no dispatch-metadata operation, so this
 * factory selects the same Ghidra/IDA candidates as `createBinarySession`.
 */
export const createNativeDispatchBinarySession = (
  config: AppConfig,
  logger: Logger,
  selectedEnvironment: Readonly<NodeJS.ProcessEnv>,
): BinarySession =>
  composeDeepBinarySession(
    runtimeAnalysisConfig(config),
    logger,
    selectedEnvironment,
  );

const composeDeepBinarySession = (
  config: AppConfig,
  logger: Logger,
  selectedEnvironment: Readonly<NodeJS.ProcessEnv>,
  settings?: AnalysisSettingsReader,
  sessionLimitations?: SessionLimitationDelivery,
): BinarySession => {
  const platform = HOST_PLATFORM.platform;
  const environment = snapshotEnvironment(selectedEnvironment, platform);
  const ghidra = new GhidraProvider(config, logger, environment);
  const ida = new IdaProvider(config, environment, (registration, selected) =>
    createIdaMcpConnection(registration, selected, { platform }),
  );
  return composeBinarySession(
    new AnalysisProviderRegistry([ghidra, ida], config.analysisProvider),
    [artifactAuxiliaryProvider(environment, platform, settings)],
    undefined,
    sessionLimitations,
  );
};

/**
 * Serve the allowlisted archive operations without adding deep-engine
 * candidates. The provider loads only when an artifact operation first runs.
 */
const artifactAuxiliaryProvider = (
  environment: Readonly<NodeJS.ProcessEnv>,
  platform: NodeJS.Platform,
  settings?: AnalysisSettingsReader,
): AnalysisProvider =>
  new LazyAnalysisProvider({
    identity: ARTIFACT_GRAPH_PROVIDER,
    capabilities: artifactCapabilities(platform).filter(({ operation }) =>
      ANDROID_ARTIFACT_OPERATIONS.has(operation),
    ),
    load: async () => {
      const { ArtifactProvider } =
        await import("../artifacts/ArtifactProvider.js");
      return new ArtifactProvider(environment, platform, settings);
    },
  });

/** Compose an execution-free managed session without native provider selection. */
export const createManagedBinarySession = (): BinarySession =>
  composeBinarySession(new AnalysisProviderRegistry([]), [
    new LazyAnalysisProvider(managedStaticProviderDeclaration()),
  ]);

/**
 * Compose the artifact operations without candidates for deep analysis
 * engines. Only the allowlisted archive operations are served.
 */
export const createArtifactBinarySession = (
  selectedEnvironment: Readonly<NodeJS.ProcessEnv>,
  platform: NodeJS.Platform = HOST_PLATFORM.platform,
  settings?: AnalysisSettingsReader,
): Promise<BinarySession> =>
  Promise.resolve(
    composeBinarySession(
      new AnalysisProviderRegistry([]),
      [
        artifactAuxiliaryProvider(
          snapshotEnvironment(selectedEnvironment, platform),
          platform,
          settings,
        ),
      ],
      undefined,
    ),
  );

/**
 * Compose path-selected `inspect_artifact`: a directory is inventoried by the
 * artifact provider directly, and any other path in its own artifact-only
 * session. Neither uses a caller's open session target.
 */
export const createArtifactPathInspection = (
  selectedEnvironment: Readonly<NodeJS.ProcessEnv>,
  platform: NodeJS.Platform = HOST_PLATFORM.platform,
  settings?: AnalysisSettingsReader,
): ArtifactPathInspectionDependencies => ({
  inspectArtifactDirectory: async (path, parameters, options, retained) => {
    const { ArtifactProvider } =
      await import("../artifacts/ArtifactProvider.js");
    return new ArtifactProvider(
      snapshotEnvironment(selectedEnvironment, platform),
      platform,
      settings,
    ).inspectDirectory(path, parameters, options, retained);
  },
  createArtifactBinarySession: () =>
    createArtifactBinarySession(selectedEnvironment, platform, settings),
});

/** Compose native inspection utilities without candidates for deep analysis. */
export const createNativeBinarySession = (
  selectedEnvironment: Readonly<NodeJS.ProcessEnv>,
  platform: NodeJS.Platform = HOST_PLATFORM.platform,
): Promise<BinarySession> =>
  import("../native/NativeMacOSProvider.js").then(({ NativeMacOSProvider }) =>
    composeBinarySession(
      new AnalysisProviderRegistry([]),
      [
        new NativeMacOSProvider(
          snapshotEnvironment(selectedEnvironment, platform),
          undefined,
          platform,
        ),
      ],
      undefined,
    ),
  );
