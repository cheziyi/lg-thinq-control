import { ThinqError } from "../error.js";
import { createApi, request } from "./api.js";
import type { ThinqAccount } from "./models/account.js";
import type { ThinqAppliance } from "./models/appliance.js";
import { parseAppliances } from "./protocol/appliances.js";

/** The account's appliances, of every type: check `deviceType` before building
 * a client for one. It rejects with a `ThinqError` when the request fails, and
 * with an `Error` for a country LG does not serve. */
export async function getAppliances(
  account: ThinqAccount,
): Promise<ThinqAppliance[]> {
  const appliances = parseAppliances(
    await request(createApi(account).asyncGetDeviceList()),
  );
  if (appliances === null) {
    throw new ThinqError("LG replied without a list of appliances", 502);
  }
  return appliances;
}
