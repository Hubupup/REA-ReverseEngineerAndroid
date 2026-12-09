import { describe, expect, it } from "vitest";

import {
  ANDROID_PUBLIC_TOOL_NAMES,
} from "../../src/contracts/androidToolAllowlist.js";
import {
  contractsForToolFamilies,
  isAndroidPublicTool,
} from "../../src/contracts/toolFamilies.js";
import {
  ANDROID_PUBLIC_FAMILY_IDS,
} from "../../src/contracts/toolFamilyIds.js";

describe("Android public surface", () => {
  it("advertises only Android tools and includes the explicit allowlist", () => {
    const names = contractsForToolFamilies(undefined).map(({ name }) => name);
    const publicNames: readonly string[] = names;
    expect(new Set(names).size).toBe(names.length);
    expect(names.every(isAndroidPublicTool)).toBe(true);
    expect(
      [...ANDROID_PUBLIC_TOOL_NAMES].every((name) =>
        publicNames.includes(name),
      ),
    ).toBe(true);
    expect(names.length).toBeLessThanOrEqual(120);
  });

  it("publishes the canonical Android-only family set", () => {
    expect(ANDROID_PUBLIC_FAMILY_IDS).toHaveLength(12);
  });
});
