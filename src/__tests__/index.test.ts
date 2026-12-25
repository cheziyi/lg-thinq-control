import { expect, it } from "vitest";
import * as api from "../index.js";

it("exports what a caller calls, passes or receives", () => {
  expect(Object.keys(api).sort()).toEqual([
    "AIR_CONDITIONER_JOB_MODES",
    "AIR_CONDITIONER_TOTAL_POLLUTION_LEVELS",
    "AIR_CONDITIONER_WIND_STRENGTHS",
    "APPLIANCE_TYPES",
    "AirConditionerClient",
    "DEHUMIDIFIER_JOB_MODES",
    "DEHUMIDIFIER_WIND_STRENGTHS",
    "DehumidifierClient",
    "ThinqConnectionError",
    "ThinqError",
    "getAppliances",
  ]);
});
