import type { AirConditionerDevice } from "thinqconnect";
import {
  parseReadableNames,
  parseWritable,
  parseWritableNames,
  parseWritableOnOff,
  parseWritableRange,
} from "../../cloud/protocol/values.js";
import type { AirConditionerCapabilities } from "../models/capabilities.js";
import type { AirConditionerJobMode } from "../models/state.js";
import {
  AIR_CONDITIONER_OPERATION_MODES,
  DISPLAY_LIGHTS,
  JOB_MODES,
  AIR_CONDITIONER_PROPERTIES as PROPERTIES,
  TARGET_TEMPERATURE_PROPERTIES,
  WIND_STRENGTHS,
} from "./tables.js";

export function parseAirConditionerCapabilities(
  device: AirConditionerDevice,
): AirConditionerCapabilities {
  return {
    powerOn: parseWritableOnOff(
      device,
      PROPERTIES.powerOn,
      AIR_CONDITIONER_OPERATION_MODES,
    ),
    jobModes: parseWritableNames(device, PROPERTIES.jobMode, JOB_MODES),
    targetTemperatureRanges: parseTargetTemperatureRanges(device),
    windStrengths: parseWritableNames(
      device,
      PROPERTIES.windStrength,
      WIND_STRENGTHS,
    ),
    windStepRange: parseWritableRange(device, PROPERTIES.windStep),
    rotateUpDown: parseWritable(device, PROPERTIES.rotateUpDown),
    rotateLeftRight: parseWritable(device, PROPERTIES.rotateLeftRight),
    powerSaveEnabled: parseWritable(device, PROPERTIES.powerSaveEnabled),
    displayLight: parseWritableOnOff(
      device,
      PROPERTIES.displayLight,
      DISPLAY_LIGHTS,
    ),
  };
}

function parseTargetTemperatureRanges(
  device: AirConditionerDevice,
): AirConditionerCapabilities["targetTemperatureRanges"] {
  const ranges: AirConditionerCapabilities["targetTemperatureRanges"] = {};
  // A mode the air conditioner only reports, and is never written, still
  // takes a temperature.
  for (const jobMode of [
    ...parseReadableNames(device, PROPERTIES.jobMode, JOB_MODES),
    ...parseWritableNames(device, PROPERTIES.jobMode, JOB_MODES),
  ]) {
    const range = parseTargetTemperatureRange(device, jobMode);
    if (range !== null) {
      ranges[jobMode] = {
        minInC: range.min,
        maxInC: range.max,
        stepInC: range.step,
        exceptInC: range.except,
      };
    }
  }
  return ranges;
}

function parseTargetTemperatureRange(
  device: AirConditionerDevice,
  jobMode: AirConditionerJobMode,
) {
  const property = TARGET_TEMPERATURE_PROPERTIES[jobMode];
  return property === undefined ? null : parseWritableRange(device, property);
}
