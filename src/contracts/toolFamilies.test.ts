import { describe, expect, expectTypeOf, it } from "vitest";

import {
  isAndroidCatalogToolAdvertised,
  isToolAdvertised,
  TOOL_FAMILY_DEFINITIONS,
  toolFamilyId,
} from "./toolFamilies.js";
import {
  ANDROID_PUBLIC_FAMILY_IDS,
  isToolFamilyAdvertised,
  registerToolFamilies,
  TOOL_FAMILY_IDS,
  type ToolFamilyId,
} from "./toolFamilyIds.js";
import { TOOL_CONTRACTS, toolContract } from "./toolContracts.js";
import type {
  officialOutputSchemas,
  enhancedOutputSchemas,
  nativeOutputSchemas,
  artifactOutputSchemas,
  managedOutputSchemas,
  managedWorkflowOutputSchemas,
} from "./toolOutputSchemaGroups.js";

// Catalog resolution must retain the exact schema owned by each named family.
expectTypeOf(
  toolContract("inspect_native_instruction").outputSchema,
).toEqualTypeOf<typeof officialOutputSchemas.inspect_native_instruction>();
expectTypeOf(toolContract("analyze_function").outputSchema).toEqualTypeOf<
  typeof enhancedOutputSchemas.analyze_function
>();
expectTypeOf(toolContract("inspect_macho").outputSchema).toEqualTypeOf<
  typeof nativeOutputSchemas.inspect_macho
>();
expectTypeOf(toolContract("inspect_artifact").outputSchema).toEqualTypeOf<
  typeof artifactOutputSchemas.inspect_artifact
>();
expectTypeOf(
  toolContract("inspect_managed_artifact").outputSchema,
).toEqualTypeOf<typeof managedOutputSchemas.inspect_managed_artifact>();
expectTypeOf(
  toolContract("compare_managed_members").outputSchema,
).toEqualTypeOf<typeof managedWorkflowOutputSchemas.compare_managed_members>();

describe("tool families", () => {
  it("declares exactly one definition per published id", () => {
    expect(TOOL_FAMILY_DEFINITIONS.map(({ id }) => id)).toEqual([
      ...TOOL_FAMILY_IDS,
    ]);
  });

  it("runs registrars in published id order", () => {
    const seen: string[] = [];
    const registrars = Object.fromEntries(
      TOOL_FAMILY_IDS.toReversed().map((id) => [
        id,
        (): void => {
          seen.push(id);
        },
      ]),
    ) as unknown as { readonly [Id in ToolFamilyId]: () => void };
    registerToolFamilies(registrars);
    expect(seen).toEqual([...ANDROID_PUBLIC_FAMILY_IDS]);
  });

  it("advertises every registered tool without a family scope", () => {
    expect(isToolFamilyAdvertised(undefined, undefined)).toBe(true);
    expect(isToolFamilyAdvertised(undefined, "browser")).toBe(false);
  });

  it("admits only selected Android public families within a scope", () => {
    const selected = new Set(["adb"]);
    expect(isToolFamilyAdvertised(selected, "adb")).toBe(true);
    expect(isToolFamilyAdvertised(selected, "android")).toBe(false);
    expect(isToolFamilyAdvertised(selected, "browser")).toBe(false);
    expect(isToolFamilyAdvertised(selected, undefined)).toBe(false);
  });

  it("uses family scope for registered tools and allows unknown focused tools", () => {
    expect(isToolAdvertised("search_guidance", undefined)).toBe(true);
    expect(isToolAdvertised("inspect_sqlite_database", undefined)).toBe(true);
    expect(isToolAdvertised("analyze_javascript_application", undefined)).toBe(
      false,
    );
    expect(isToolAdvertised("not_a_tool", undefined)).toBe(true);
    expect(isToolAdvertised("not_a_tool", new Set(["adb"]))).toBe(false);
  });

  it("keeps the deferred catalog on its exact Android allowlist", () => {
    expect(isAndroidCatalogToolAdvertised("search_guidance", undefined)).toBe(
      true,
    );
    expect(
      isAndroidCatalogToolAdvertised("inspect_sqlite_database", undefined),
    ).toBe(false);
  });

  it("covers every contract exactly once", () => {
    const owners = new Map<string, string[]>();
    for (const { id, contracts } of TOOL_FAMILY_DEFINITIONS)
      for (const { name } of contracts)
        owners.set(name, [...(owners.get(name) ?? []), id]);
    expect([...owners].filter(([, ids]) => ids.length > 1)).toEqual([]);
    expect([...owners.keys()].sort()).toEqual(
      TOOL_CONTRACTS.map(({ name }) => name).sort(),
    );
    for (const [name, ids] of owners)
      expect(toolFamilyId(name), name).toBe(ids[0]);
    for (const name of [
      "export_web_scripts",
      "trace_web_module_imports",
      "trace_web_source_location",
    ] as const)
      expect(toolFamilyId(name)).toBe("application");
    expect(toolFamilyId("not_a_tool")).toBeUndefined();
  });
});
