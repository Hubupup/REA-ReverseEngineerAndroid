import { TOOL_CONTRACT_GROUPS, TOOL_CONTRACTS } from "./toolContracts.js";
import {
  ANDROID_PUBLIC_FAMILY_IDS,
  isToolFamilyAdvertised,
  type ToolFamilyId,
} from "./toolFamilyIds.js";
import { ANDROID_PUBLIC_TOOL_NAMES } from "./androidToolAllowlist.js";

/** Families published in full; the other Android families use the explicit allowlist. */
const ANDROID_FULL_FAMILY_IDS: ReadonlySet<ToolFamilyId> = new Set([
  "android",
  "flutter",
  "frida",
  "apktool",
  "jeb",
  "adb",
]);

/** One selectable family: a stable selection id and its complete contract set. */
export interface ToolFamilyDefinition {
  readonly id: ToolFamilyId;
  readonly surface: string;
  readonly contracts: readonly (typeof TOOL_CONTRACTS)[number][];
}

/**
 * Complete ordered tool-family inventory. Every contract in `TOOL_CONTRACTS`
 * belongs to exactly one family; runtime advertising scopes and the product
 * catalog both derive from this single grouping.
 */
export const TOOL_FAMILY_DEFINITIONS = [
  {
    id: "direct",
    surface: "official-proxy",
    contracts: TOOL_CONTRACT_GROUPS.OFFICIAL_TOOL_CONTRACTS,
  },
  {
    id: "enhanced",
    surface: "enhanced",
    contracts: TOOL_CONTRACT_GROUPS.ENHANCED_TOOL_CONTRACTS,
  },
  {
    id: "native",
    surface: "native-provider",
    contracts: [
      ...TOOL_CONTRACT_GROUPS.NATIVE_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.BINARY_DIAGNOSTICS_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.CUTTER_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.REVERSE_ENGINEERING_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.GDB_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.RIZIN_DEBUG_TOOL_CONTRACTS,
    ],
  },
  {
    id: "artifact",
    surface: "artifact-provider",
    contracts: [
      ...TOOL_CONTRACT_GROUPS.ARTIFACT_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.RELEASE_EXPOSURE_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.DESKTOP_APPLICATION_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.EVM_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.GO_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.GPU_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.IL2CPP_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.LABVIEW_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.MODEL_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.RUST_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.PYTHON_PYC_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.DEB_PACKAGE_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.NUGET_NUPKG_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.VSIX_PACKAGE_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.OCI_IMAGE_LAYOUT_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.YARA_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.ERLANG_BEAM_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.V8_CODE_CACHE_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.MAVEN_GRADLE_METADATA_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.WASM_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.APK_SIGNATURE_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.SQLITE_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.CAPTURE_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.SIGNAL_TOOL_CONTRACTS,
    ],
  },
  {
    id: "managed",
    surface: "managed",
    contracts: [
      ...TOOL_CONTRACT_GROUPS.MANAGED_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.MANAGED_WORKFLOW_TOOL_CONTRACTS,
    ],
  },
  {
    id: "firmware",
    surface: "firmware-provider",
    contracts: TOOL_CONTRACT_GROUPS.FIRMWARE_TOOL_CONTRACTS,
  },
  {
    id: "uefi",
    surface: "firmware-provider",
    contracts: TOOL_CONTRACT_GROUPS.UEFI_TOOL_CONTRACTS,
  },
  {
    id: "android",
    surface: "android-provider",
    contracts: TOOL_CONTRACT_GROUPS.ANDROID_TOOL_CONTRACTS,
  },
  {
    id: "pcap",
    surface: "pcap-provider",
    contracts: TOOL_CONTRACT_GROUPS.PCAP_TOOL_CONTRACTS,
  },
  {
    id: "flutter",
    surface: "flutter-provider",
    contracts: TOOL_CONTRACT_GROUPS.FLUTTER_TOOL_CONTRACTS,
  },
  {
    id: "frida",
    surface: "instrumentation-provider",
    contracts: TOOL_CONTRACT_GROUPS.FRIDA_TOOL_CONTRACTS,
  },
  {
    id: "apktool",
    surface: "apktool-provider",
    contracts: TOOL_CONTRACT_GROUPS.APKTOOL_TOOL_CONTRACTS,
  },
  {
    id: "jeb",
    surface: "jeb-provider",
    contracts: TOOL_CONTRACT_GROUPS.JEB_TOOL_CONTRACTS,
  },
  {
    id: "adb",
    surface: "adb-provider",
    contracts: TOOL_CONTRACT_GROUPS.ADB_TOOL_CONTRACTS,
  },
  {
    id: "browser",
    surface: "browser-provider",
    contracts: [
      ...TOOL_CONTRACT_GROUPS.BROWSER_PROVIDER_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.WEB_RUNTIME_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.WEB_NETWORK_CAPTURE_TOOL_CONTRACTS,
    ],
  },
  {
    id: "electron",
    surface: "electron-provider",
    contracts: TOOL_CONTRACT_GROUPS.ELECTRON_TOOL_CONTRACTS,
  },
  {
    id: "javascript-runtime",
    surface: "runtime-provider",
    contracts:
      TOOL_CONTRACT_GROUPS.JAVASCRIPT_RUNTIME_OBSERVATION_TOOL_CONTRACTS,
  },
  {
    id: "application",
    surface: "application-workflow",
    contracts: [
      ...TOOL_CONTRACT_GROUPS.APPLICATION_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.ANALYSIS_SETTINGS_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.ENVIRONMENT_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.DESKTOP_BUILD_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.ANALYSIS_VIEW_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.WEB_SCRIPT_TOOL_CONTRACTS,
      ...TOOL_CONTRACT_GROUPS.JAVASCRIPT_RECOVERY_TOOL_CONTRACTS,
    ],
  },
  {
    id: "session",
    surface: "session",
    contracts: TOOL_CONTRACT_GROUPS.SESSION_TOOL_CONTRACTS,
  },
] as const satisfies readonly ToolFamilyDefinition[];

const familyByTool = new Map<string, ToolFamilyId>();
for (const { id, contracts } of TOOL_FAMILY_DEFINITIONS)
  for (const contract of contracts) familyByTool.set(contract.name, id);

/** The family that owns a public tool name; undefined when none does. */
export const toolFamilyId = (name: string): ToolFamilyId | undefined =>
  familyByTool.get(name);

/** Whether a tool belongs to this fork's public Android surface. */
export const isAndroidPublicTool = (name: string): boolean => {
  const family = toolFamilyId(name);
  return (
    family !== undefined &&
    (ANDROID_PUBLIC_FAMILY_IDS as readonly string[]).includes(family) &&
    (ANDROID_FULL_FAMILY_IDS.has(family) || ANDROID_PUBLIC_TOOL_NAMES.has(name))
  );
};

/** Whether one registered tool belongs to an optional family selection. */
export const isToolAdvertised = (
  name: string,
  selection: ReadonlySet<string> | undefined,
): boolean => {
  const family = toolFamilyId(name);
  return family === undefined
    ? selection === undefined
    : isToolFamilyAdvertised(selection, family);
};

/** Whether one catalog tool belongs to the exact published Android surface. */
export const isAndroidCatalogToolAdvertised = (
  name: string,
  selection: ReadonlySet<string> | undefined,
): boolean => {
  const family = toolFamilyId(name);
  return (
    isAndroidPublicTool(name) &&
    family !== undefined &&
    isToolFamilyAdvertised(selection, family)
  );
};

/**
 * Contracts in the selected families, in canonical catalog order.
 * An absent selection means the complete catalog, matching unscoped servers.
 */
export const contractsForToolFamilies = (
  selection: ReadonlySet<string> | undefined,
): readonly (typeof TOOL_CONTRACTS)[number][] =>
  TOOL_CONTRACTS.filter(({ name }) => {
    const family = toolFamilyId(name);
    return (
      isAndroidPublicTool(name) &&
      family !== undefined &&
      (selection === undefined || selection.has(family))
    );
  });
