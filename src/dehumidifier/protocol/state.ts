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

/** One command for each field, in the order to send them, but the one that
 * switches off. */
export function buildDehumidifierCommands(
  control: DehumidifierControl,
): Command[] {
  const commands: Command[] = [];
  if (control.powerOn === true) {
    commands.push(buildPower(true));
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
  return commands;
}

/** The command that switches off, to send last: LG refuses most others to
 * a dehumidifier that is off. `null` for a control that does not. */
export function buildDehumidifierPowerOff(
  control: DehumidifierControl,
): Command | null {
  return control.powerOn === false ? buildPower(false) : null;
}

function buildPower(powerOn: boolean): Command {
  return {
    [PROPERTIES.powerOn]: encodeOnOff(DEHUMIDIFIER_OPERATION_MODES, powerOn),
  };
}
