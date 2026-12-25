import { describe, expect, it } from "vitest";
import * as lgThinqControl from "../index.js";

describe("the package", () => {
  it("exports the errors, and nothing else", () => {
    expect(Object.keys(lgThinqControl).sort()).toEqual(["ThinqError"]);
  });
});
