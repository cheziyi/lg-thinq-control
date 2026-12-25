import { DehumidifierDevice } from "thinqconnect";
import { checkInRange, checkOneOf, checkTaken } from "../cloud/control.js";
import { DeviceLink } from "../cloud/device.js";
import type { ThinqAccount } from "../cloud/models/account.js";
import type { ThinqAppliance } from "../cloud/models/appliance.js";
import type { DehumidifierCapabilities } from "./models/capabilities.js";
import type { DehumidifierControl, DehumidifierState } from "./models/state.js";
import { parseDehumidifierCapabilities } from "./protocol/capabilities.js";
import {
  buildDehumidifierCommands,
  buildDehumidifierPowerOff,
  parseDehumidifierState,
} from "./protocol/state.js";

export interface DehumidifierClientOptions {
  account: ThinqAccount;
}

/** An appliance whose `deviceType` is `dehumidifier`. Every method rejects with
 * a `ThinqError` when a request fails. The first call of any also asks LG for
 * the model's profile, which the client then keeps. */
export class DehumidifierClient {
  private readonly link: DeviceLink<DehumidifierDevice>;

  /** It sends nothing. It throws an `Error` for an appliance of another type,
   * and for a country LG does not serve. */
  constructor(appliance: ThinqAppliance, options: DehumidifierClientOptions) {
    this.link = new DeviceLink(
      appliance,
      options.account,
      "dehumidifier",
      DehumidifierDevice,
    );
  }

  /** Which fields and values of `setState` this model takes. */
  async getCapabilities(): Promise<DehumidifierCapabilities> {
    return parseDehumidifierCapabilities(await this.link.getDevice());
  }

  /** Asks LG for the settings and the humidity beside them. */
  async getState(): Promise<DehumidifierState> {
    return parseDehumidifierState(await this.link.getDeviceWithState());
  }

  /** Changes part of the state, with one request for each field: `powerOn: true`
   * first and `powerOn: false` last. When LG refuses one, those before it have
   * been applied and those after it are not sent, but for `powerOn: false`,
   * which always is. It rejects with an `Error`, and changes nothing, for a field
   * or a value `getCapabilities` says the model does not take. A call waits for
   * the client's earlier ones to settle. */
  setState(control: DehumidifierControl): Promise<void> {
    return this.link.enqueue(async () => {
      const device = await this.link.getDevice();
      checkControl(parseDehumidifierCapabilities(device), control);
      await this.link.send(
        device,
        buildDehumidifierCommands(control),
        buildDehumidifierPowerOff(control),
      );
    });
  }
}

function checkControl(
  capabilities: DehumidifierCapabilities,
  control: DehumidifierControl,
): void {
  checkTaken("powerOn", control.powerOn, capabilities.powerOn);
  checkOneOf("jobMode", control.jobMode, capabilities.jobModes);
  checkOneOf("windStrength", control.windStrength, capabilities.windStrengths);
  const range = capabilities.targetHumidityRange;
  checkInRange(
    "targetHumidityInPercent",
    control.targetHumidityInPercent,
    range && {
      min: range.minInPercent,
      max: range.maxInPercent,
      step: range.stepInPercent,
      except: range.exceptInPercent,
    },
  );
}
