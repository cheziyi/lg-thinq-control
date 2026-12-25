import type { WritableRange } from "./protocol/values.js";

// Each check passes a field the caller left out.

export function checkTaken(
  field: string,
  value: unknown,
  taken: boolean,
): void {
  if (value !== undefined && !taken) {
    throw new Error(`The appliance takes no ${field}`);
  }
}

export function checkOneOf(
  field: string,
  value: string | undefined,
  allowed: readonly string[],
): void {
  checkTaken(field, value, allowed.length > 0);
  if (value !== undefined && !allowed.includes(value)) {
    throw new Error(
      `The appliance takes no ${field} of ${value}, only ${allowed.join(", ")}`,
    );
  }
}

export function checkInRange(
  field: string,
  value: number | undefined,
  range: WritableRange | null,
): void {
  if (value === undefined) {
    return;
  }
  if (range === null) {
    throw new Error(`The appliance takes no ${field}`);
  }
  const { min, max, step, except } = range;
  if (
    !(value >= min && value <= max && isWhole((value - min) / step)) ||
    except.includes(value)
  ) {
    const exceptions = except.length > 0 ? `, except ${except.join(", ")}` : "";
    throw new Error(
      `The appliance takes no ${field} of ${value}, only ${min} to ${max} in steps of ${step}${exceptions}`,
    );
  }
}

// Floating point puts (16.1 - 16) / 0.1 just above 1.
function isWhole(value: number): boolean {
  return Math.abs(value - Math.round(value)) < 1e-6;
}
