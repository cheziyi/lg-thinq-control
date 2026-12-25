import { describe, expect, it } from "vitest";
import * as tables from "../tables.js";

describe("the dehumidifier tables", () => {
  it("hold every property and value as the SDK and LG write them", () => {
    expect({ ...tables }).toEqual({
      DEHUMIDIFIER_PROPERTIES: {
        powerOn: "dehumidifierOperationMode",
        jobMode: "currentJobMode",
        currentHumidityInPercent: "currentHumidity",
        targetHumidityInPercent: "targetHumidity",
        windStrength: "windStrength",
      },
      DEHUMIDIFIER_OPERATION_MODES: { on: "POWER_ON", off: "POWER_OFF" },
      JOB_MODES: {
        rapidHumidity: "RAPID_HUMIDITY",
        clothesDry: "CLOTHES_DRY",
        airClean: "AIR_CLEAN",
        quietHumidity: "QUIET_HUMIDITY",
        smartHumidity: "SMART_HUMIDITY",
        intensiveDry: "INTENSIVE_DRY",
      },
      WIND_STRENGTHS: { low: "LOW", mid: "MID", high: "HIGH", auto: "AUTO" },
    });
  });
});
