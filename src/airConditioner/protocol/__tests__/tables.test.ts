import { describe, expect, it } from "vitest";
import * as tables from "../tables.js";

describe("the air conditioner tables", () => {
  it("hold every property and value as the SDK and LG write them", () => {
    expect({ ...tables }).toEqual({
      AIR_CONDITIONER_PROPERTIES: {
        powerOn: "airConOperationMode",
        jobMode: "currentJobMode",
        currentTemperatureInC: "currentTemperatureC",
        targetTemperatureInC: "targetTemperatureC",
        temperatureUnit: "temperatureUnit",
        windStrength: "windStrength",
        windStep: "windStep",
        rotateUpDown: "windRotateUpDown",
        rotateLeftRight: "windRotateLeftRight",
        powerSaveEnabled: "powerSaveEnabled",
        displayLight: "displayLight",
        humidityInPercent: "humidity",
        pm1: "pm1",
        pm25: "pm2",
        pm10: "pm10",
        totalPollutionLevel: "totalPollutionLevel",
        filterRemainInPercent: "filterRemainPercent",
      },
      TARGET_TEMPERATURE_PROPERTIES: {
        cool: "coolTargetTemperatureC",
        airDry: "coolTargetTemperatureC",
        heat: "heatTargetTemperatureC",
        auto: "autoTargetTemperatureC",
      },
      CELSIUS: "C",
      AIR_CONDITIONER_OPERATION_MODES: { on: "POWER_ON", off: "POWER_OFF" },
      DISPLAY_LIGHTS: { on: "ON", off: "OFF" },
      JOB_MODES: {
        cool: "COOL",
        airDry: "AIR_DRY",
        fan: "FAN",
        auto: "AUTO",
        heat: "HEAT",
        airClean: "AIR_CLEAN",
        aroma: "AROMA",
        energySaving: "ENERGY_SAVING",
      },
      WIND_STRENGTHS: {
        breeze: "BREEZE",
        nature: "NATURE",
        slow: "SLOW",
        slowLow: "SLOW_LOW",
        low: "LOW",
        lowMid: "LOW_MID",
        mid: "MID",
        midHigh: "MID_HIGH",
        high: "HIGH",
        power: "POWER",
        auto: "AUTO",
      },
      POLLUTION_LEVELS: {
        invalid: "INVALID",
        good: "GOOD",
        normal: "NORMAL",
        bad: "BAD",
        veryBad: "VERY_BAD",
      },
    });
  });
});
