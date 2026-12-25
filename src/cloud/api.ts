import {
  SUPPORTED_COUNTRIES,
  ThinQApi,
  type ThinQApiResponse,
} from "thinqconnect";
import { ThinqConnectionError, ThinqError } from "../error.js";
import type { ThinqAccount } from "./models/account.js";
import {
  NO_LG_ERROR_CODE,
  NO_REPLY_ERROR_MESSAGE,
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
  if (errorCode === null && status < 400) {
    return body;
  }
  if (errorCode === NO_LG_ERROR_CODE) {
    throw errorMessage === NO_REPLY_ERROR_MESSAGE
      ? new ThinqConnectionError("LG sent no reply")
      : new ThinqError("LG sent a reply the SDK cannot read", 502);
  }
  if (errorCode === null || errorCode === REPLY_WITHOUT_ERROR_CODE) {
    throw new ThinqError(`LG replied with HTTP status ${status}`, status);
  }
  throw new ThinqError(
    `LG refused the request: ${errorMessage} (${errorCode})`,
    status,
    errorCode,
  );
}

/** `request` for a reply whose body is an object. The SDK resolves a reply that
 * is not LG's, such as a proxy's web page, without a body. */
export async function requestObject(
  send: Promise<ThinQApiResponse>,
  name: string,
): Promise<Record<string, unknown>> {
  const body = await request(send);
  if (!isObject(body)) {
    throw new ThinqError(`LG replied without ${name}`, 502);
  }
  return body;
}

export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
