import {
  SUPPORTED_COUNTRIES,
  ThinQApi,
  type ThinQApiResponse,
} from "thinqconnect";
import { ThinqError } from "../error.js";
import type { ThinqAccount } from "./models/account.js";
import {
  NO_REPLY_ERROR_CODE,
  REPLY_WITHOUT_ERROR_CODE,
} from "./protocol/tables.js";

export function createApi(account: ThinqAccount): ThinQApi {
  const countries = Object.values(SUPPORTED_COUNTRIES).flat().sort();
  if (!countries.includes(account.country)) {
    throw new Error(
      `LG serves no country ${account.country}, only ${countries.join(", ")}`,
    );
  }
  return new ThinQApi(account.accessToken, account.country, account.clientId);
}

/** The body of LG's reply. It rejects with a `ThinqError` for a request that
 * failed, which the SDK resolves like one that worked. */
export async function request(
  send: Promise<ThinQApiResponse>,
): Promise<unknown> {
  const { status, body, errorCode, errorMessage } = await send;
  if (errorCode === null) {
    return body;
  }
  if (errorCode === NO_REPLY_ERROR_CODE) {
    throw new ThinqError("LG sent no reply", 503);
  }
  if (errorCode === REPLY_WITHOUT_ERROR_CODE) {
    throw new ThinqError(`LG replied with HTTP status ${status}`, status);
  }
  throw new ThinqError(
    `LG refused the request: ${errorMessage} (${errorCode})`,
    status,
    errorCode,
  );
}
