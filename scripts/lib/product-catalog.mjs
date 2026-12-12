import { formatGeneratedFile } from "./format-generated-file.mjs";

import { assertSameNames, loadSources } from "./catalog-core.mjs";
import { createCliInventory } from "./catalog-cli.mjs";
import {
  ANDROID_PROVIDER_IDS,
  providerCatalog,
  toolFamilyCatalog,
} from "./catalog-builders.mjs";

/**
 * Project only the providers and operations the Android-only surface composes.
 * `providerCatalog` derives every declaration in the tree so a shared source
 * can be validated independently; the published catalog must not advertise a
 * provider or tool this fork never registers.
 */
const androidProviders = (sources, providers) => {
  const publicTools = new Set(
    sources.toolFamilies
      .contractsForToolFamilies(undefined)
      .map(({ name }) => name),
  );
  return providers
    .filter(({ id }) => ANDROID_PROVIDER_IDS.has(id))
    .map(({ id, name, version, capabilities }) => ({
      id,
      name,
      version,
      capabilities: capabilities.filter((operation) =>
        publicTools.has(operation),
      ),
    }))
    .filter(({ capabilities }) => capabilities.length > 0);
};

/** Project current runtime contracts into deterministic, machine-readable facts. */
export const createProductCatalog = async (root) => {
  const sources = await loadSources(root);
  const cli = createCliInventory(
    sources.cliRegistry.cliCommands(sources.cli.createCli()),
  );
  assertSameNames(
    "Primary CLI inventory",
    cli.primary,
    sources.catalogIdentity.CLI_COMMAND_NAMES,
  );
  const tools = toolFamilyCatalog(sources);
  const providers = androidProviders(sources, providerCatalog(sources));
  const metadata = sources.packageMetadata.PACKAGE_METADATA;
  return {
    package: {
      name: metadata.name,
      version: metadata.version,
      sdk: {
        server: metadata.serverSdkVersion,
        client: metadata.clientSdkVersion,
        core: metadata.coreSdkVersion,
      },
      skill_version: metadata.skillVersion,
    },
    tools,
    providers,
    setup_clients: sources.supportedClients.SUPPORTED_CLIENT_DEFINITIONS.map(
      ({ name, displayName, format }) => ({
        id: name,
        display_name: displayName,
        format,
        configuration: format === "unsupported" ? "detect-only" : "managed",
      }),
    ),
    cli: {
      primary_count: cli.primary.length,
      commands: cli.primary,
      aliases: cli.aliases,
    },
    runtime_catalog: {
      counts: sources.catalogIdentity.DEFAULT_CATALOG_IDENTITY.counts,
      digests: {
        // Full runtime schema digests belong to server identity, not this facts projection.
        providers_sha256:
          sources.catalogIdentity.digestCatalogProjection(providers),
      },
    },
  };
};

/** Stable build-generated representation of the product catalog. */
export const serializeProductCatalog = (catalog) =>
  formatGeneratedFile(
    "docs/public/product-catalog.json",
    JSON.stringify(catalog, null, 2),
  );
