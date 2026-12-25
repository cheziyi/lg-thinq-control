import type {
  ConnectBaseDevice,
  DynamicObjectOrStringArray,
  ThinQApi,
} from "thinqconnect";
import { ThinqError } from "../error.js";
import { createApi, request } from "./api.js";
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

  constructor(
    private readonly appliance: ThinqAppliance,
    account: ThinqAccount,
    deviceType: ApplianceType,
    private readonly deviceClass: DeviceClass<Device>,
  ) {
    if (appliance.deviceType !== deviceType) {
      throw new Error(
        `${appliance.alias} is of type ${appliance.deviceType}, not ${deviceType}`,
      );
    }
    this.api = createApi(account);
  }

  /** A new instance each time: the SDK keeps the state on the instance, so
   * two calls that shared one would overwrite each other's. */
  async getDevice(): Promise<Device> {
    const { deviceId, modelName, alias } = this.appliance;
    return new this.deviceClass(
      this.api,
      deviceId,
      "",
      modelName,
      alias,
      false,
      await this.getProfile(),
    );
  }

  async getDeviceWithState(): Promise<Device> {
    const device = await this.getDevice();
    device.setStatus(
      requireObject(
        await request(this.api.asyncGetDeviceStatus(this.appliance.deviceId)),
        "a state",
      ),
    );
    return device;
  }

  async send(device: Device, commands: Command[]): Promise<void> {
    for (const command of commands) {
      await request(device.doMultiAttributeCommand(command));
    }
  }

  private getProfile(): Promise<DeviceProfile> {
    this.profile ??= this.requestProfile().catch((error) => {
      this.profile = undefined;
      throw error;
    });
    return this.profile;
  }

  private async requestProfile(): Promise<DeviceProfile> {
    return requireObject(
      await request(this.api.asyncGetDeviceProfile(this.appliance.deviceId)),
      "a profile",
    ) as DeviceProfile;
  }
}

function requireObject(body: unknown, name: string): Record<string, unknown> {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new ThinqError(`LG replied without ${name}`, 502);
  }
  return body as Record<string, unknown>;
}
