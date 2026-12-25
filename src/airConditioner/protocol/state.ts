import type { AirConditionerDevice } from "thinqconnect";
import type { Command } from "../../cloud/device.js";
import {
  encodeOnOff,
  parseBoolean,
  parseName,
  parseNumber,
  parseOnOff,
} from "../../cloud/protocol/values.js";
import type {
  AirConditionerControl,
  AirConditionerJobMode,
  AirConditionerState,
} from "../models/state.js";
import {
  AIR_CONDITIONER_OPERATION_MODES,
  CELSIUS,
  DISPLAY_LIGHTS,
  JOB_MODES,
  POLLUTION_LEVELS,
  AIR_CONDITIONER_PROPERTIES as PROPERTIES,
  TARGET_TEMPERATURE_PROPERTIES,
  WIND_STRENGTHS,
} from "./tables.js";

export function parseAirConditionerState(
  device: AirConditionerDevice,
): AirConditionerState {
  return {
    powerOn: parseOnOff(
      device,
      PROPERTIES.powerOn,
      AIR_CONDITIONER_OPERATION_MODES,
    ),
    jobMode: parseName(device, PROPERTIES.jobMode, JOB_MODES),
    targetTemperatureInC: parseNumber(device, PROPERTIES.targetTemperatureInC),
    windStrength: parseName(device, PROPERTIES.windStrength, WIND_STRENGTHS),
    windStep: parseNumber(device, PROPERTIES.windStep),
    rotateUpDown: parseBoolean(device, PROPERTIES.rotateUpDown),
    rotateLeftRight: parseBoolean(device, PROPERTIES.rotateLeftRight),
    powerSaveEnabled: parseBoolean(device, PROPERTIES.powerSaveEnabled),
    displayLight: parseOnOff(device, PROPERTIES.displayLight, DISPLAY_LIGHTS),
    currentTemperatureInC: parseNumber(
      device,
      PROPERTIES.currentTemperatureInC,
    ),
    humidityInPercent: parseNumber(device, PROPERTIES.humidityInPercent),
    pm1: parseNumber(device, PROPERTIES.pm1),
    pm25: parseNumber(device, PROPERTIES.pm25),
    pm10: parseNumber(device, PROPERTIES.pm10),
    totalPollutionLevel: parseName(
      device,
      PROPERTIES.totalPollutionLevel,
      POLLUTION_LEVELS,
    ),
    filterRemainInPercent: parseNumber(
      device,
      PROPERTIES.filterRemainInPercent,
    ),
  };
}

/** One command for each field, in the order to send them, but the one that
 * switches off. `jobMode` is the one
 * the air conditioner will be in when it takes the target temperature. */
export function buildAirConditionerCommands(
  control: AirConditionerControl,
  jobMode: AirConditionerJobMode | null,
): Command[] {
  const commands: Command[] = [];
  if (control.powerOn === true) {
    commands.push(buildPower(true));
  }
  if (control.jobMode !== undefined) {
    commands.push({ [PROPERTIES.jobMode]: JOB_MODES[control.jobMode] });
  }
  const temperatureProperty =
    jobMode === null ? undefined : TARGET_TEMPERATURE_PROPERTIES[jobMode];
  if (
    control.targetTemperatureInC !== undefined &&
    temperatureProperty !== undefined
  ) {
    commands.push({
      [temperatureProperty]: control.targetTemperatureInC,
      [PROPERTIES.temperatureUnit]: CELSIUS,
    });
  }
  if (control.windStrength !== undefined) {
    commands.push({
      [PROPERTIES.windStrength]: WIND_STRENGTHS[control.windStrength],
    });
  }
  for (const field of [
    "windStep",
    "rotateUpDown",
    "rotateLeftRight",
    "powerSaveEnabled",
  ] as const) {
    const value = control[field];
    if (value !== undefined) {
      commands.push({ [PROPERTIES[field]]: value });
    }
  }
  if (control.displayLight !== undefined) {
    commands.push({
      [PROPERTIES.displayLight]: encodeOnOff(
        DISPLAY_LIGHTS,
        control.displayLight,
      ),
    });
  }
  return commands;
}

/** The command that switches off, to send last: LG refuses most others to
 * an air conditioner that is off. `null` for a control that does not. */
export function buildAirConditionerPowerOff(
  control: AirConditionerControl,
): Command | null {
  return control.powerOn === false ? buildPower(false) : null;
}

function buildPower(powerOn: boolean): Command {
  return {
    [PROPERTIES.powerOn]: encodeOnOff(AIR_CONDITIONER_OPERATION_MODES, powerOn),
  };
}
