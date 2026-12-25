import type {
  AirConditionerJobMode,
  AirConditionerTotalPollutionLevel,
  AirConditionerWindStrength,
} from "../models/state.js";

export const AIR_CONDITIONER_PROPERTIES = {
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
} as const;

/** The property that sets the target temperature in each job mode. LG
 * documents none for the modes left out. */
export const TARGET_TEMPERATURE_PROPERTIES: Partial<
  Record<AirConditionerJobMode, string>
> = {
  cool: "coolTargetTemperatureC",
  airDry: "coolTargetTemperatureC",
  heat: "heatTargetTemperatureC",
  auto: "autoTargetTemperatureC",
};

export const CELSIUS = "C";

export const AIR_CONDITIONER_OPERATION_MODES = {
  on: "POWER_ON",
  off: "POWER_OFF",
} as const;

export const DISPLAY_LIGHTS = { on: "ON", off: "OFF" } as const;

export const JOB_MODES: Record<AirConditionerJobMode, string> = {
  cool: "COOL",
  airDry: "AIR_DRY",
  fan: "FAN",
  auto: "AUTO",
  heat: "HEAT",
  airClean: "AIR_CLEAN",
  aroma: "AROMA",
  energySaving: "ENERGY_SAVING",
};

export const WIND_STRENGTHS: Record<AirConditionerWindStrength, string> = {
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
};

export const POLLUTION_LEVELS: Record<
  AirConditionerTotalPollutionLevel,
  string
> = {
  invalid: "INVALID",
  good: "GOOD",
  normal: "NORMAL",
  bad: "BAD",
  veryBad: "VERY_BAD",
};
