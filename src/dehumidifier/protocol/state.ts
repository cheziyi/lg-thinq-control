import type { DehumidifierDevice } from "thinqconnect";
import type { Command } from "../../cloud/device.js";
import {
  encodeOnOff,
  parseName,
  parseNumber,
  parseOnOff,
} from "../../cloud/protocol/values.js";
import type {
  DehumidifierControl,
  DehumidifierState,
} from "../models/state.js";
import {
  DEHUMIDIFIER_OPERATION_MODES,
  JOB_MODES,
  DEHUMIDIFIER_PROPERTIES as PROPERTIES,
  WIND_STRENGTHS,
} from "./tables.js";

export function parseDehumidifierState(
  device: DehumidifierDevice,
): DehumidifierState {
  return {
    powerOn: parseOnOff(
      device,
      PROPERTIES.powerOn,
      DEHUMIDIFIER_OPERATION_MODES,
    ),
    jobMode: parseName(device, PROPERTIES.jobMode, JOB_MODES),
    targetHumidityInPercent: parseNumber(
      device,
      PROPERTIES.targetHumidityInPercent,
    ),
    windStrength: parseName(device, PROPERTIES.windStrength, WIND_STRENGTHS),
    currentHumidityInPercent: parseNumber(
      device,
      PROPERTIES.currentHumidityInPercent,
    ),
  };
}

/** One command for each field, in the order to send them. */
export function buildDehumidifierCommands(
  control: DehumidifierControl,
): Command[] {
  const commands: Command[] = [];
  const { powerOn } = control;
  if (powerOn === true) {
    commands.push(buildPower(powerOn));
  }
  if (control.jobMode !== undefined) {
    commands.push({ [PROPERTIES.jobMode]: JOB_MODES[control.jobMode] });
  }
  if (control.targetHumidityInPercent !== undefined) {
    commands.push({
      [PROPERTIES.targetHumidityInPercent]: control.targetHumidityInPercent,
    });
  }
  if (control.windStrength !== undefined) {
    commands.push({
      [PROPERTIES.windStrength]: WIND_STRENGTHS[control.windStrength],
    });
  }
  // Last, because LG refuses commands to a dehumidifier that is off.
  if (powerOn === false) {
    commands.push(buildPower(powerOn));
  }
  return commands;
}

function buildPower(powerOn: boolean): Command {
  return {
    [PROPERTIES.powerOn]: encodeOnOff(DEHUMIDIFIER_OPERATION_MODES, powerOn),
  };
}
