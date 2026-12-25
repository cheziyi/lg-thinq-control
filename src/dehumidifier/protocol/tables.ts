import type {
  DehumidifierJobMode,
  DehumidifierWindStrength,
} from "../models/state.js";

export const DEHUMIDIFIER_PROPERTIES = {
  powerOn: "dehumidifierOperationMode",
  jobMode: "currentJobMode",
  currentHumidityInPercent: "currentHumidity",
  targetHumidityInPercent: "targetHumidity",
  windStrength: "windStrength",
} as const;

export const DEHUMIDIFIER_OPERATION_MODES = {
  on: "POWER_ON",
  off: "POWER_OFF",
} as const;

export const JOB_MODES: Record<DehumidifierJobMode, string> = {
  rapidHumidity: "RAPID_HUMIDITY",
  clothesDry: "CLOTHES_DRY",
  airClean: "AIR_CLEAN",
  quietHumidity: "QUIET_HUMIDITY",
  smartHumidity: "SMART_HUMIDITY",
  intensiveDry: "INTENSIVE_DRY",
};

export const WIND_STRENGTHS: Record<DehumidifierWindStrength, string> = {
  low: "LOW",
  mid: "MID",
  high: "HIGH",
  auto: "AUTO",
};
