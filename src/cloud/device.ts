import type {
  ConnectBaseDevice,
  DynamicObjectOrStringArray,
  ThinQApi,
} from "thinqconnect";
import { ThinqError } from "../error.js";
import { createApi, isObject, requestObject } from "./api.js";
import type { ThinqAccount } from "./models/account.js";
import type { ApplianceType, ThinqAppliance } from "./models/appliance.js";

type DeviceProfile = Record<string, DynamicObjectOrStringArray>;

type DeviceClass<Device> = new (
  api: ThinQApi,
  deviceId: string,
  deviceType: string,
  modelName: string,
  alias: string,
  reportable: boolean,
  profile: DeviceProfile,
) => Device;

/** SDK properties that go to LG in one request. */
export type Command = Record<string, string | number | boolean>;

/** One appliance, through the SDK's own class for its type. */
export class DeviceLink<Device extends ConnectBaseDevice> {
  private readonly api: ThinQApi;
  private profile: Promise<DeviceProfile> | undefined;
  private lastTask: Promise<unknown> = Promise.resolve();

  constructor(
    private readonly appliance: ThinqAppliance,
    account: ThinqAccount,
    deviceType: ApplianceType,
    private readonly deviceClass: DeviceClass<Device>,
  ) {
    if (appliance.deviceType !== deviceType) {
      throw new Error(
        `${appliance.alias ?? appliance.deviceId} is of type ${appliance.deviceType}, not ${deviceType}`,
      );
    }
    this.api = createApi(account);
  }

  /** Runs the task once those before it have settled. */
  enqueue<Result>(task: () => Promise<Result>): Promise<Result> {
    const result = this.lastTask.then(task);
    this.lastTask = result.catch(() => undefined);
    return result;
  }

  /** A new instance each time: the SDK keeps the state on the instance, so
   * two calls that shared one would overwrite each other's. */
  async getDevice(): Promise<Device> {
    this.profile ??= this.requestProfile().catch((error) => {
      this.profile = undefined;
      throw error;
    });
    return this.createDevice(await this.profile);
  }

  async getDeviceWithState(): Promise<Device> {
    const device = await this.getDevice();
    const state = await requestObject(
      this.api.asyncGetDeviceStatus(this.appliance.deviceId),
      "a state",
    );
    readReply("state", () => device.setStatus(state));
    return device;
  }

  /** Sends the commands in turn up to the first LG refuses, then `lastCommand`
   * whether or not it refused one. */
  async send(
    device: Device,
    commands: Command[],
    lastCommand: Command | null,
  ): Promise<void> {
    const sendOne = (command: Command) =>
      requestObject(device.doMultiAttributeCommand(command), "a result");
    try {
      for (const command of commands) {
        await sendOne(command);
      }
    } finally {
      if (lastCommand !== null) {
        await sendOne(lastCommand);
      }
    }
  }

  private async requestProfile(): Promise<DeviceProfile> {
    const profile = (await requestObject(
      this.api.asyncGetDeviceProfile(this.appliance.deviceId),
      "a profile",
    )) as DeviceProfile;
    if (!isObject(profile.property)) {
      throw new ThinqError("LG replied without a profile", 502);
    }
    // The client keeps the profile, so one the SDK cannot read is refused here.
    readReply("profile", () => this.createDevice(profile));
    return profile;
  }

  private createDevice(profile: DeviceProfile): Device {
    const { deviceId, modelName, alias } = this.appliance;
    return new this.deviceClass(
      this.api,
      deviceId,
      "",
      modelName ?? "",
      alias ?? "",
      false,
      profile,
    );
  }
}

// The SDK throws a TypeError for a reply whose parts have another shape.
function readReply(name: string, read: () => unknown): void {
  try {
    read();
  } catch (error) {
    throw new ThinqError(
      `LG sent a ${name} the SDK cannot read: ${error}`,
      502,
    );
  }
}
