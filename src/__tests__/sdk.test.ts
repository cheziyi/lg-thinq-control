import {
  AirConditionerDevice,
  DehumidifierDevice,
  ThinQApi,
} from "thinqconnect";
import { describe, expect, it } from "vitest";

describe("thinqconnect", () => {
  // It is a CommonJS package, whose named exports Node finds by scanning it.
  it("loads by name from an ES module", () => {
    expect(ThinQApi).toBeTypeOf("function");
    expect(AirConditionerDevice).toBeTypeOf("function");
    expect(DehumidifierDevice).toBeTypeOf("function");
  });
});
