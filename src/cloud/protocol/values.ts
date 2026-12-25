import type { ConnectBaseDevice } from "thinqconnect";

/** One of the names a table gives LG's values, or `null` for a value the table
 * does not hold. */
export function decodeValue<Name extends string>(
  table: Record<Name, string>,
  value: unknown,
): Name | null {
  for (const name in table) {
    if (table[name] === value) {
      return name;
    }
  }
  return null;
}

// `getStatus` throws a TypeError for a property the profile leaves out of a
// resource it has, such as a temperature in a unit the model does not list.
function readProperty(device: ConnectBaseDevice, property: string): unknown {
  return property in device.profiles.propertyMap
    ? device.getStatus(property)
    : null;
}

export function parseNumber(
  device: ConnectBaseDevice,
  property: string,
): number | null {
  const value = readProperty(device, property);
  return typeof value === "number" ? value : null;
}

export function parseBoolean(
  device: ConnectBaseDevice,
  property: string,
): boolean | null {
  const value = readProperty(device, property);
  return typeof value === "boolean" ? value : null;
}

export function parseName<Name extends string>(
  device: ConnectBaseDevice,
  property: string,
  table: Record<Name, string>,
): Name | null {
  return decodeValue(table, readProperty(device, property));
}

/** The names of the values the profile says the appliance reports. */
export function parseReadableNames<Name extends string>(
  device: ConnectBaseDevice,
  property: string,
  table: Record<Name, string>,
): Name[] {
  return decodeNames(device.profiles.propertyMap[property]?.r, table);
}

/** The names of the values the profile lets a caller write. */
export function parseWritableNames<Name extends string>(
  device: ConnectBaseDevice,
  property: string,
  table: Record<Name, string>,
): Name[] {
  return decodeNames(device.profiles.propertyMap[property]?.w, table);
}

function decodeNames<Name extends string>(
  values: unknown,
  table: Record<Name, string>,
): Name[] {
  return Array.isArray(values)
    ? values
        .map((value) => decodeValue(table, value))
        .filter((name) => name !== null)
    : [];
}

export type OnOff = Record<"on" | "off", string>;

export function parseOnOff(
  device: ConnectBaseDevice,
  property: string,
  table: OnOff,
): boolean | null {
  const name = parseName(device, property, table);
  return name === null ? null : name === "on";
}

export function encodeOnOff(table: OnOff, on: boolean): string {
  return on ? table.on : table.off;
}

export function parseWritableOnOff(
  device: ConnectBaseDevice,
  property: string,
  table: OnOff,
): boolean {
  const names = parseWritableNames(device, property, table);
  return names.includes("on") && names.includes("off");
}

export function parseWritable(
  device: ConnectBaseDevice,
  property: string,
): boolean {
  return device.profiles.propertyMap[property]?.w === true;
}

export interface WritableRange {
  min: number;
  max: number;
  step: number;
  /** Values between `min` and `max` that the appliance does not take. */
  except: number[];
}

export function parseWritableRange(
  device: ConnectBaseDevice,
  property: string,
): WritableRange | null {
  const range = device.profiles.propertyMap[property]?.w;
  if (typeof range !== "object" || range === null || Array.isArray(range)) {
    return null;
  }
  const { min, max, step = 1, except } = range;
  return typeof min === "number" &&
    typeof max === "number" &&
    typeof step === "number"
    ? {
        min,
        max,
        step,
        except: Array.isArray(except)
          ? except.filter((value) => typeof value === "number")
          : [],
      }
    : null;
}
