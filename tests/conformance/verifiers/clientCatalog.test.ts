import { expect, it } from "vitest";
import {
  contractsForToolFamilies,
  isAndroidPublicTool,
} from "../../../src/contracts/toolFamilies.js";
import { clientCatalogFixture } from "../../../scripts/verify/clients/catalog.mjs";

it("scopes native client catalog verification to Android artifact tools", () => {
  const fixture = clientCatalogFixture("scoped-chat");
  const contracts = contractsForToolFamilies(new Set(["artifact"]));

  expect(fixture.setupArguments).toEqual(["--tool-families", "artifact"]);
  expect(contracts.map(({ name }) => name)).toEqual([
    "inspect_artifact",
    "extract_artifact",
    "inspect_apk_signature",
  ]);
  expect(contracts.every(({ name }) => isAndroidPublicTool(name))).toBe(true);
  fixture.assertNames(
    contracts.map(({ name }) => `mcp__rea__${name}`),
    "mcp__rea__",
  );
});
