import { AirConditionerDevice } from "thinqconnect";
import { checkInRange, checkOneOf, checkTaken } from "../cloud/control.js";
import { DeviceLink } from "../cloud/device.js";
import type { ThinqAccount } from "../cloud/models/account.js";
import type { ThinqAppliance } from "../cloud/models/appliance.js";
import type { AirConditionerCapabilities } from "./models/capabilities.js";
import type {
  AirConditionerControl,
  AirConditionerJobMode,
  AirConditionerState,
} from "./models/state.js";
import { parseAirConditionerCapabilities } from "./protocol/capabilities.js";
import {
  buildAirConditionerCommands,
  buildAirConditionerPowerOff,
  parseAirConditionerState,
} from "./protocol/state.js";

export interface AirConditionerClientOptions {
  account: ThinqAccount;
}

/** An appliance whose `deviceType` is `airConditioner`. Every method rejects
 * with a `ThinqError` when a request fails. The first call of any also asks LG
 * for the model's profile, which the client then keeps. */
export class AirConditionerClient {
  private readonly link: DeviceLink<AirConditionerDevice>;

  /** It sends nothing. It throws an `Error` for an appliance of another type,
   * and for a country LG does not serve. */
  constructor(appliance: ThinqAppliance, options: AirConditionerClientOptions) {
    this.link = new DeviceLink(
      appliance,
      options.account,
      "airConditioner",
      AirConditionerDevice,
    );
  }

  /** Which fields and values of `setState` this model takes. */
  async getCapabilities(): Promise<AirConditionerCapabilities> {
    return parseAirConditionerCapabilities(await this.link.getDevice());
  }

  /** Asks LG for the settings and the readings beside them. */
  async getState(): Promise<AirConditionerState> {
    return parseAirConditionerState(await this.link.getDeviceWithState());
  }

  /** Changes part of the state, with one request for each field: `powerOn: true`
   * first and `powerOn: false` last. When LG refuses one, those before it have
   * been applied and those after it are not sent, but for `powerOn: false`,
   * which always is. It rejects with an `Error`, and changes nothing, for a field
   * or a value `getCapabilities` says the model does not take. A
   * `targetTemperatureInC` without a `jobMode` reads the state first: each mode
   * has a target temperature of its own. A call waits for the client's earlier
   * ones to settle. */
  setState(control: AirConditionerControl): Promise<void> {
    return this.link.enqueue(async () => {
      const device = await this.link.getDevice();
      const capabilities = parseAirConditionerCapabilities(device);
      checkControl(capabilities, control);
      let jobMode = control.jobMode ?? null;
      if (control.targetTemperatureInC !== undefined) {
        jobMode ??= (await this.getState()).jobMode;
        checkTargetTemperature(
          capabilities,
          control.targetTemperatureInC,
          jobMode,
        );
      }
      await this.link.send(
        device,
        buildAirConditionerCommands(control, jobMode),
        buildAirConditionerPowerOff(control),
      );
    });
  }
}

function checkControl(
  capabilities: AirConditionerCapabilities,
  control: AirConditionerControl,
): void {
  for (const field of [
    "powerOn",
    "rotateUpDown",
    "rotateLeftRight",
    "powerSaveEnabled",
    "displayLight",
  ] as const) {
    checkTaken(field, control[field], capabilities[field]);
  }
  checkOneOf("jobMode", control.jobMode, capabilities.jobModes);
  checkOneOf("windStrength", control.windStrength, capabilities.windStrengths);
  checkInRange("windStep", control.windStep, capabilities.windStepRange);
}

function checkTargetTemperature(
  capabilities: AirConditionerCapabilities,
  targetTemperatureInC: number,
  jobMode: AirConditionerJobMode | null,
): void {
  const range =
    jobMode === null
      ? undefined
      : capabilities.targetTemperatureRanges[jobMode];
  if (range === undefined) {
    throw new Error(
      `The appliance takes no targetTemperatureInC in jobMode ${jobMode}`,
    );
  }
  checkInRange("targetTemperatureInC", targetTemperatureInC, {
    min: range.minInC,
    max: range.maxInC,
    step: range.stepInC,
    except: range.exceptInC,
  });
}
