import { names } from "./catalog-core.mjs";

/** Build tool-family counts and sorted tool-name lists. */
export const toolFamilyCatalog = (sources) => {
  const publicContracts =
    sources.toolFamilies.contractsForToolFamilies(undefined);
  const publicNames = new Set(publicContracts.map(({ name }) => name));
  const families = sources.toolFamilies.TOOL_FAMILY_DEFINITIONS.map(
    ({ id, surface, contracts }) => ({
      id,
      surface,
      contracts: contracts.filter(({ name }) => publicNames.has(name)),
    }),
  )
    .filter(({ contracts }) => contracts.length > 0)
    .map(({ id, surface, contracts }) => ({
      id,
      surface,
      count: contracts.length,
      tools: names(contracts),
    }));
  const familyTotal = families.reduce(
    (total, family) => total + family.count,
    0,
  );
  if (familyTotal !== publicContracts.length)
    throw new Error(
      "Tool family inventory does not match the Android allowlist",
    );
  return { total: familyTotal, families };
};

/**
 * Providers the Android-only fork actually composes. `capabilityDeclarations`
 * also describes upstream providers that stay in the tree for port
 * compatibility; their operations can share a name with an Android tool, so
 * an operation-name intersection alone would advertise an engine this fork
 * never selects.
 */
export const ANDROID_PROVIDER_IDS = new Set([
  "adb",
  "apk-signature",
  "apktool",
  "byte-entropy",
  "flutter",
  "frida",
  "ghidra",
  "ida",
  "jadx",
  "jeb",
  "rea-analysis-view",
  "rea-android-application",
  "rea-artifact-graph",
  "rea-elf-notes",
  "rea-native-exports",
]);

/** Derive provider capabilities from the same static declarations used by composition. */
export const providerCatalog = (sources) => {
  const contractNames = new Set(
    sources.toolContracts.TOOL_CONTRACTS.map(({ name }) => name),
  );
  const providers = new Map();
  for (const declaration of Object.values(
    sources.capabilityDeclarations.CAPABILITY_DECLARATIONS,
  )) {
    for (const { identity, operations } of declaration.providers) {
      let provider = providers.get(identity.id);
      if (provider === undefined) {
        provider = { ...identity, capabilities: new Set() };
        providers.set(identity.id, provider);
      } else if (
        provider.name !== identity.name ||
        provider.version !== identity.version
      ) {
        throw new TypeError(
          `Provider ${identity.id} has conflicting source identities`,
        );
      }
      let selectedOperations = operations;
      if (!Array.isArray(operations)) {
        const contracts =
          sources.toolContracts.TOOL_CONTRACT_GROUPS[operations.group];
        if (contracts === undefined)
          throw new TypeError(
            `Provider ${identity.id} declares an unknown contract group: ${operations.group}`,
          );
        selectedOperations = contracts.map(({ name }) => name);
      }
      for (const operation of selectedOperations) {
        if (!contractNames.has(operation))
          throw new TypeError(
            `Provider ${identity.id} declares an unknown analyst operation: ${operation}`,
          );
        provider.capabilities.add(operation);
      }
    }
  }
  return [...providers.values()]
    .filter(({ capabilities }) => capabilities.size > 0)
    .map(({ id, name, version, capabilities }) => ({
      id,
      name,
      version,
      capabilities: [...capabilities].sort((left, right) =>
        left.localeCompare(right),
      ),
    }))
    .sort((left, right) => left.id.localeCompare(right.id));
};
