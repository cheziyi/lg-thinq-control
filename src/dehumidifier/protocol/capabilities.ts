import type { DehumidifierDevice } from "thinqconnect";
import {
  parseWritableNames,
  parseWritableOnOff,
  parseWritableRange,
} from "../../cloud/protocol/values.js";
import type { DehumidifierCapabilities } from "../models/capabilities.js";
import {
  DEHUMIDIFIER_OPERATION_MODES,
  JOB_MODES,
  DEHUMIDIFIER_PROPERTIES as PROPERTIES,
  WIND_STRENGTHS,
} from "./tables.js";

export function parseDehumidifierCapabilities(
  device: DehumidifierDevice,
): DehumidifierCapabilities {
  const range = parseWritableRange(device, PROPERTIES.targetHumidityInPercent);
  return {
    powerOn: parseWritableOnOff(
      device,
      PROPERTIES.powerOn,
      DEHUMIDIFIER_OPERATION_MODES,
    ),
    jobModes: parseWritableNames(device, PROPERTIES.jobMode, JOB_MODES),
    targetHumidityRange: range && {
      minInPercent: range.min,
      maxInPercent: range.max,
      stepInPercent: range.step,
      exceptInPercent: range.except,
    },
    windStrengths: parseWritableNames(
      device,
      PROPERTIES.windStrength,
      WIND_STRENGTHS,
    ),
  };
}
