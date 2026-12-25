import type { ThinqAppliance } from "../models/appliance.js";
import { DEVICE_TYPES } from "./tables.js";
import { decodeValue } from "./values.js";

interface DeviceListItem {
  deviceId?: unknown;
  deviceInfo?: {
    deviceType?: unknown;
    modelName?: unknown;
    alias?: unknown;
  } | null;
}

/** The appliances of a list, without any that has no `deviceId`: no call can
 * name one. `null` for a body that is not a list. */
export function parseAppliances(body: unknown): ThinqAppliance[] | null {
  if (!Array.isArray(body)) {
    return null;
  }
  return body.flatMap((item: DeviceListItem | null) =>
    typeof item?.deviceId === "string"
      ? [
          {
            deviceId: item.deviceId,
            deviceType: decodeValue(DEVICE_TYPES, item.deviceInfo?.deviceType),
            modelName: parseText(item.deviceInfo?.modelName),
            alias: parseText(item.deviceInfo?.alias),
          },
        ]
      : [],
  );
}

function parseText(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}
