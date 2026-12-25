import type { ThinqAppliance } from "../models/appliance.js";
import { DEVICE_TYPES } from "./tables.js";
import { decodeValue } from "./values.js";

interface DeviceListItem {
  deviceId: string;
  deviceInfo: { deviceType: string; modelName: string; alias: string };
}

/** `null` for a body that is not a list of devices. */
export function parseAppliances(body: unknown): ThinqAppliance[] | null {
  if (!Array.isArray(body) || !body.every(isDeviceListItem)) {
    return null;
  }
  return body.map(({ deviceId, deviceInfo }) => ({
    deviceId,
    deviceType: decodeValue(DEVICE_TYPES, deviceInfo.deviceType),
    modelName: deviceInfo.modelName,
    alias: deviceInfo.alias,
  }));
}

function isDeviceListItem(item: unknown): item is DeviceListItem {
  const { deviceId, deviceInfo } = (item ?? {}) as Partial<DeviceListItem>;
  return (
    typeof deviceId === "string" && typeof deviceInfo?.deviceType === "string"
  );
}
