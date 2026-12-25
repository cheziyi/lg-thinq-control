import { describe, expect, it } from "vitest";
import { checkInRange } from "../control.js";

describe("checkInRange", () => {
  const check = (value: number, min: number, max: number, step: number) => () =>
    checkInRange("field", value, { min, max, step, except: [] });

  it("counts the steps from the lowest value", () => {
    expect(check(3, 1, 7, 2)).not.toThrow();
    expect(check(4, 1, 7, 2)).toThrow("only 1 to 7 in steps of 2");
  });

  it("takes every step of a tenth", () => {
    for (let tenths = 160; tenths <= 300; tenths++) {
      expect(check(tenths / 10, 16, 30, 0.1)).not.toThrow();
    }
    expect(check(16.15, 16, 30, 0.1)).toThrow();
  });

  it("refuses an exception, and names it", () => {
    expect(() =>
      checkInRange("field", 17, { min: 16, max: 30, step: 1, except: [17] }),
    ).toThrow("only 16 to 30 in steps of 1, except 17");
  });
});
