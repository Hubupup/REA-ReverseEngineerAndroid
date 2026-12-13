import { expect, it } from "vitest";
import {
  contractsForToolFamilies,
  isAndroidPublicTool,
} from "../../../src/contracts/toolFamilies.js";
import {
  SCOPED_CLIENT_FAMILIES,
  SCOPED_CLIENT_SETUP_ARGUMENTS,
} from "../../../scripts/verify/clients/catalogScope.mjs";

it("scopes native client catalog verification to Android artifact tools", () => {
  const contracts = contractsForToolFamilies(new Set(SCOPED_CLIENT_FAMILIES));

  expect(SCOPED_CLIENT_FAMILIES).toEqual(["artifact"]);
  expect(SCOPED_CLIENT_SETUP_ARGUMENTS).toEqual([
    "--tool-families",
    "artifact",
  ]);
  expect(contracts.map(({ name }) => name)).toEqual([
    "inspect_artifact",
    "extract_artifact",
    "inspect_apk_signature",
  ]);
  expect(contracts.every(({ name }) => isAndroidPublicTool(name))).toBe(true);
});
